import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app';
import { Product } from '../models/Product';
import { Cart } from '../models/Cart';
import { DeliveryZone } from '../models/DeliveryZone';
import { Order } from '../models/Order';

const TEST_MONGODB_URI = process.env.TEST_MONGODB_URI || (process.env.MONGODB_URI ? `${process.env.MONGODB_URI.replace(/\/$/, '')}/checkout_test` : '');
let hasDatabase = !!TEST_MONGODB_URI;

const productData = {
  name: 'Test Product',
  slug: 'test-product',
  description: 'A test product',
  sku: 'TST-001',
  price: 100,
  stock: 10,
  isPublished: true,
  category: new mongoose.Types.ObjectId(),
};

const variantProductData = {
  name: 'Variant Product',
  slug: 'variant-product',
  description: 'Has variants',
  sku: 'VAR-001',
  price: 200,
  stock: 5,
  isPublished: true,
  category: new mongoose.Types.ObjectId(),
  variants: [
    {
      name: 'Size',
      options: [
        { label: 'Small', price: 180, stock: 3, sku: 'VAR-S' },
        { label: 'Large', price: 220, stock: 2, sku: 'VAR-L' },
      ],
    },
  ],
};

const unpublishedProductData = {
  name: 'Unpublished Product',
  slug: 'unpublished-product',
  description: 'Not available',
  sku: 'UNP-001',
  price: 50,
  stock: 10,
  isPublished: false,
  category: new mongoose.Types.ObjectId(),
};

const deliveryZoneData = {
  name: 'Accra Central',
  areas: ['Accra Central', 'Osu', 'Airport'],
  deliveryFee: 30,
  estimatedDeliveryTime: '1-2 days',
  isActive: true,
};

const inactiveZoneData = {
  name: 'Inactive Zone',
  areas: ['Remote Area'],
  deliveryFee: 50,
  estimatedDeliveryTime: '5 days',
  isActive: false,
};

const validOrderBody = {
  customerInformation: {
    fullName: 'John Doe',
    phone: '0241234567',
    email: 'john@example.com',
  },
  fulfillmentMethod: 'delivery',
  shippingAddress: {
    region: 'Greater Accra',
    city: 'Accra',
    area: 'Osu',
  },
  paymentMethod: 'cash_on_delivery',
};

beforeAll(async () => {
  if (hasDatabase) {
    try {
      await mongoose.connect(TEST_MONGODB_URI, {
        serverSelectionTimeoutMS: 5000,
        connectTimeoutMS: 5000,
      });
    } catch {
      hasDatabase = false;
    }
  }
}, 10000);

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await mongoose.disconnect();
  }
});

beforeEach(async () => {
  if (!hasDatabase) return;
  await Promise.all([
    Product.deleteMany({}),
    Cart.deleteMany({}),
    DeliveryZone.deleteMany({}),
    Order.deleteMany({}),
  ]);
});

(hasDatabase ? describe : describe.skip)('Checkout — POST /api/v1/orders', () => {
  describe('validation', () => {
    it('should reject missing customerInformation', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .send({ fulfillmentMethod: 'delivery', paymentMethod: 'cash_on_delivery' });
      expect(res.status).toBe(400);
    });

    it('should reject missing fullName', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'delivery',
          paymentMethod: 'cash_on_delivery',
          shippingAddress: { region: 'GA', city: 'Accra', area: 'Osu' },
          deliveryZoneId: new mongoose.Types.ObjectId().toString(),
        });
      expect(res.status).toBe(400);
    });

    it('should reject invalid email', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'notanemail' },
          fulfillmentMethod: 'delivery',
          paymentMethod: 'cash_on_delivery',
          shippingAddress: { region: 'GA', city: 'Accra', area: 'Osu' },
          deliveryZoneId: new mongoose.Types.ObjectId().toString(),
        });
      expect(res.status).toBe(400);
    });

    it('should reject invalid fulfillmentMethod', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'courier',
          paymentMethod: 'cash_on_delivery',
        });
      expect(res.status).toBe(400);
    });

    it('should reject invalid paymentMethod', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'bitcoin',
        });
      expect(res.status).toBe(400);
    });
  });

  describe('delivery', () => {
    it('should create a delivery order from cart', async () => {
      const product = await Product.create(productData);
      const zone = await DeliveryZone.create(deliveryZoneData);

      const sessionId = 'test-session-del-1';
      await Cart.create({
        sessionId,
        items: [{ product: product._id, name: product.name, price: product.price, quantity: 2 }],
      });
      const res = await request(app)
        .post('/api/v1/orders')
        .set('Cookie', [`sessionId=${sessionId}`])
        .send({ ...validOrderBody, deliveryZoneId: zone._id.toString() });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.orderNumber).toMatch(/^ORD-/);
      expect(res.body.data.items).toHaveLength(1);
      expect(res.body.data.items[0].name).toBe('Test Product');
      expect(res.body.data.items[0].price).toBe(100);
      expect(res.body.data.items[0].quantity).toBe(2);
      expect(res.body.data.items[0].subtotal).toBe(200);
      expect(res.body.data.subtotal).toBe(200);
      expect(res.body.data.deliveryFee).toBe(30);
      expect(res.body.data.totalAmount).toBe(230);
      expect(res.body.data.fulfillmentMethod).toBe('delivery');
      expect(res.body.data.paymentMethod).toBe('cash_on_delivery');
      expect(res.body.data.paymentStatus).toBe('pending');
      expect(res.body.data.orderStatus).toBe('pending');
    });

    it('should create a delivery order from direct items', async () => {
      const zone = await DeliveryZone.create(deliveryZoneData);
      const product = await Product.create(productData);

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          ...validOrderBody,
          deliveryZoneId: zone._id.toString(),
          items: [{ productId: product._id.toString(), quantity: 1 }],
        });

      console.log('Delivery from cart response:', JSON.stringify(res.body, null, 2));
      expect(res.status).toBe(201);
      expect(res.body.data.items).toHaveLength(1);
      expect(res.body.data.subtotal).toBe(100);
      expect(res.body.data.totalAmount).toBe(130);
    });

    it('should reject delivery without deliveryZoneId', async () => {
      await Product.create(productData);

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          ...validOrderBody,
          items: [{ productId: (await Product.findOne()!)?._id?.toString() || '000000000000000000000000', quantity: 1 }],
        });

      expect(res.status).toBe(400);
    });

    it('should reject inactive delivery zone', async () => {
      const product = await Product.create(productData);
      const zone = await DeliveryZone.create(inactiveZoneData);

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          ...validOrderBody,
          deliveryZoneId: zone._id.toString(),
          items: [{ productId: product._id.toString(), quantity: 1 }],
        });

      expect(res.status).toBe(400);
    });

    it('should reject delivery without shipping address', async () => {
      const product = await Product.create(productData);

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'delivery',
          paymentMethod: 'cash_on_delivery',
          items: [{ productId: product._id.toString(), quantity: 1 }],
        });

      expect(res.status).toBe(400);
    });
  });

  describe('pickup', () => {
    it('should create a pickup order', async () => {
      const product = await Product.create(productData);

      const sessionId = 'test-session-pickup-1';
      await Cart.create({
        sessionId,
        items: [{ product: product._id, name: product.name, price: product.price, quantity: 1 }],
      });

      const res = await request(app)
        .post('/api/v1/orders')
        .set('Cookie', [`sessionId=${sessionId}`])
        .send({
          customerInformation: { fullName: 'Jane Doe', phone: '0247654321', email: 'jane@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'paystack',
        });

      expect(res.status).toBe(201);
      expect(res.body.data.fulfillmentMethod).toBe('pickup');
      expect(res.body.data.deliveryFee).toBe(0);
      expect(res.body.data.totalAmount).toBe(100);
      expect(res.body.data.shippingAddress).toBeUndefined();
    });
  });

  describe('product validation', () => {
    it('should reject unpublished product', async () => {
      const product = await Product.create(unpublishedProductData);

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'cash_on_delivery',
          items: [{ productId: product._id.toString(), quantity: 1 }],
        });

      expect(res.status).toBe(400);
    });

    it('should reject non-existent product', async () => {
      const fakeId = new mongoose.Types.ObjectId().toString();

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'cash_on_delivery',
          items: [{ productId: fakeId, quantity: 1 }],
        });

      expect(res.status).toBe(400);
    });

    it('should reject insufficient stock', async () => {
      const product = await Product.create(productData);

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'cash_on_delivery',
          items: [{ productId: product._id.toString(), quantity: 999 }],
        });

      expect(res.status).toBe(400);
    });
  });

  describe('variants', () => {
    it('should create an order with variant product', async () => {
      const product = await Product.create(variantProductData);
      const zone = await DeliveryZone.create(deliveryZoneData);

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          ...validOrderBody,
          deliveryZoneId: zone._id.toString(),
          items: [{ productId: product._id.toString(), quantity: 2, variant: { name: 'Size', label: 'Large' } }],
        });

      console.log('Delivery from cart response:', JSON.stringify(res.body, null, 2));
      expect(res.status).toBe(201);
      expect(res.body.data.items).toHaveLength(1);
      expect(res.body.data.items[0].price).toBe(220);
      expect(res.body.data.items[0].variant).toEqual({ name: 'Size', label: 'Large' });
      expect(res.body.data.subtotal).toBe(440);
      expect(res.body.data.totalAmount).toBe(470);
    });

    it('should reject invalid variant name', async () => {
      const product = await Product.create(variantProductData);

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'cash_on_delivery',
          items: [{ productId: product._id.toString(), quantity: 1, variant: { name: 'Color', label: 'Red' } }],
        });

      expect(res.status).toBe(400);
    });

    it('should reject invalid variant option', async () => {
      const product = await Product.create(variantProductData);

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'cash_on_delivery',
          items: [{ productId: product._id.toString(), quantity: 1, variant: { name: 'Size', label: 'Extra Large' } }],
        });

      expect(res.status).toBe(400);
    });

    it('should reject insufficient stock for variant', async () => {
      const product = await Product.create(variantProductData);

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'cash_on_delivery',
          items: [{ productId: product._id.toString(), quantity: 10, variant: { name: 'Size', label: 'Small' } }],
        });

      expect(res.status).toBe(400);
    });

    it('should use sale price for variant option when set', async () => {
      const product = await Product.create({
        ...variantProductData,
        variants: [
          {
            name: 'Size',
            options: [
              { label: 'Small', price: 180, salePrice: 150, stock: 5, sku: 'VAR-S' },
            ],
          },
        ],
      });

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'cash_on_delivery',
          items: [{ productId: product._id.toString(), quantity: 2, variant: { name: 'Size', label: 'Small' } }],
        });

      console.log('Delivery from cart response:', JSON.stringify(res.body, null, 2));
      expect(res.status).toBe(201);
      expect(res.body.data.items[0].price).toBe(150);
      expect(res.body.data.subtotal).toBe(300);
    });
  });

  describe('sale prices', () => {
    it('should use sale price when product has one', async () => {
      const product = await Product.create({ ...productData, salePrice: 80 });

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'cash_on_delivery',
          items: [{ productId: product._id.toString(), quantity: 3 }],
        });

      console.log('Delivery from cart response:', JSON.stringify(res.body, null, 2));
      expect(res.status).toBe(201);
      expect(res.body.data.items[0].price).toBe(80);
      expect(res.body.data.subtotal).toBe(240);
    });
  });

  describe('cart clearing', () => {
    it('should clear the cart after order creation', async () => {
      const product = await Product.create(productData);
      const zone = await DeliveryZone.create(deliveryZoneData);

      const sessionId = 'test-session-clear';
      await Cart.create({
        sessionId,
        items: [{ product: product._id, name: product.name, price: product.price, quantity: 1 }],
      });

      await request(app)
        .post('/api/v1/orders')
        .set('Cookie', [`sessionId=${sessionId}`])
        .send({ ...validOrderBody, deliveryZoneId: zone._id.toString() });

      const cart = await Cart.findOne({ sessionId });
      expect(cart?.items).toHaveLength(0);
    });
  });

  describe('empty cart regression', () => {
    it('should reject order creation without session and without items', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'cash_on_delivery',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Cart is empty');
    });

    it('should not inherit another cart when session is undefined', async () => {
      const product = await Product.create(productData);
      await Cart.create({
        items: [{ product: product._id, name: product.name, price: product.price, quantity: 3 }],
      });

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'cash_on_delivery',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Cart is empty');
      expect(res.body.data).toBeUndefined();
    });

    it('should reject order creation with a session that has no cart', async () => {
      const res = await request(app)
        .post('/api/v1/orders')
        .set('Cookie', ['sessionId=brand-new-session-without-cart'])
        .send({
          customerInformation: { fullName: 'John', phone: '0241234567', email: 'j@example.com' },
          fulfillmentMethod: 'pickup',
          paymentMethod: 'cash_on_delivery',
        });

      expect(res.status).toBe(400);
      expect(res.body.error).toBe('Cart is empty');
    });
  });

  describe('GET /api/v1/orders', () => {
    it('should return orders for a session', async () => {
      const product = await Product.create(productData);
      const zone = await DeliveryZone.create(deliveryZoneData);

      const sessionId = 'test-session-list';
      await Cart.create({
        sessionId,
        items: [{ product: product._id, name: product.name, price: product.price, quantity: 1 }],
      });

      await request(app)
        .post('/api/v1/orders')
        .set('Cookie', [`sessionId=${sessionId}`])
        .send({ ...validOrderBody, deliveryZoneId: zone._id.toString() });

      const res = await request(app)
        .get('/api/v1/orders')
        .set('Cookie', [`sessionId=${sessionId}`]);

      expect(res.status).toBe(200);
      expect(res.body.data).toHaveLength(1);
    });

    it('should return empty array for unknown session', async () => {
      const res = await request(app)
        .get('/api/v1/orders')
        .set('Cookie', ['sessionId=nonexistent']);

      expect(res.status).toBe(200);
      expect(res.body.data).toEqual([]);
    });
  });

  describe('multiple items', () => {
    it('should create order with multiple products', async () => {
      const product1 = await Product.create(productData);
      const product2 = await Product.create({ ...productData, name: 'Product 2', slug: 'product-2', sku: 'TST-002', price: 250, stock: 5 });
      const zone = await DeliveryZone.create(deliveryZoneData);

      const res = await request(app)
        .post('/api/v1/orders')
        .send({
          ...validOrderBody,
          deliveryZoneId: zone._id.toString(),
          items: [
            { productId: product1._id.toString(), quantity: 2 },
            { productId: product2._id.toString(), quantity: 1 },
          ],
        });

      console.log('Delivery from cart response:', JSON.stringify(res.body, null, 2));
      expect(res.status).toBe(201);
      expect(res.body.data.items).toHaveLength(2);
      expect(res.body.data.subtotal).toBe(450);
      expect(res.body.data.totalAmount).toBe(480);
    });
  });
});
