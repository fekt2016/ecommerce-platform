import mongoose, { Document, Schema } from 'mongoose';

export interface IOrderItem {
  product: mongoose.Types.ObjectId;
  name: string;
  sku: string;
  price: number;
  quantity: number;
  subtotal: number;
  variant?: {
    name: string;
    label: string;
  };
}

export interface ICustomerInformation {
  fullName: string;
  phone: string;
  email: string;
}

export interface IShippingAddress {
  region: string;
  city: string;
  area: string;
  digitalAddress?: string;
  additionalInstructions?: string;
}

export interface ITrackingEntry {
  status: string;
  timestamp: Date;
  note?: string;
  riderName?: string;
  riderPhone?: string;
  estimatedArrival?: string;
}

export interface IOrder extends Document {
  orderNumber: string;
  user?: mongoose.Types.ObjectId;
  sessionId?: string;
  guestId?: string;
  customerInformation: ICustomerInformation;
  items: IOrderItem[];
  subtotal: number;
  deliveryFee: number;
  totalAmount: number;
  currency: string;
  fulfillmentMethod: 'delivery' | 'pickup';
  shippingAddress?: IShippingAddress;
  pickupLocation?: string;
  paymentMethod: 'paystack' | 'cash_on_delivery';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  paymentReference?: string;
  orderStatus: 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  trackingNumber?: string;
  trackingHistory: ITrackingEntry[];
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

const orderItemSchema = new Schema<IOrderItem>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    name: { type: String, required: true },
    sku: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    subtotal: { type: Number, required: true },
    variant: {
      name: { type: String },
      label: { type: String },
    },
  },
  { _id: false }
);

const customerInformationSchema = new Schema<ICustomerInformation>(
  {
    fullName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String, required: true },
  },
  { _id: false }
);

const shippingAddressSchema = new Schema<IShippingAddress>(
  {
    region: { type: String, required: true },
    city: { type: String, required: true },
    area: { type: String, required: true },
    digitalAddress: { type: String },
    additionalInstructions: { type: String },
  },
  { _id: false }
);

const trackingEntrySchema = new Schema<ITrackingEntry>(
  {
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String },
    riderName: { type: String },
    riderPhone: { type: String },
    estimatedArrival: { type: String },
  },
  { _id: false }
);

const orderSchema = new Schema<IOrder>(
  {
    orderNumber: { type: String, required: true, unique: true },
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
    },
    sessionId: { type: String },
    guestId: { type: String, index: true },
    customerInformation: { type: customerInformationSchema, required: true },
    items: [orderItemSchema],
    subtotal: { type: Number, required: true },
    deliveryFee: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    currency: { type: String, default: 'GHS' },
    fulfillmentMethod: {
      type: String,
      enum: ['delivery', 'pickup'],
      required: true,
    },
    shippingAddress: shippingAddressSchema,
    pickupLocation: { type: String },
    paymentMethod: {
      type: String,
      enum: ['paystack', 'cash_on_delivery'],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'failed', 'refunded'],
      default: 'pending',
    },
    paymentReference: { type: String },
    orderStatus: {
      type: String,
      enum: [
        'pending',
        'confirmed',
        'ready_for_shipping',
        'with_rider',
        'first_attempt',
        'second_attempt',
        'delivered',
        'cancelled',
      ],
      default: 'pending',
    },
    trackingNumber: { type: String },
    trackingHistory: [trackingEntrySchema],
    notes: { type: String },
  },
  { timestamps: true }
);

orderSchema.index({ user: 1 });
orderSchema.index({ sessionId: 1 });
orderSchema.index({ paymentStatus: 1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ createdAt: -1 });

export const Order = mongoose.model<IOrder>('Order', orderSchema);