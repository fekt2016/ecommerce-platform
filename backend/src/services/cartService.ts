import crypto from 'crypto';
import type { Response } from 'express';
import type { AuthRequest } from '../middleware/auth';
import { Cart, ICartItem } from '../models/Cart';
import { Product } from '../models/Product';
import { AppError } from '../middleware/errorHandler';

function generateGuestId(): string {
  const letters = Math.random().toString(36).substring(2, 5);
  const digits = Math.floor(Math.random() * 900) + 100;
  return `guest-${letters}-${digits}`;
}

export function createSessionCookies(res: Response) {
  const sessionId = crypto.randomUUID();
  res.cookie('sessionId', sessionId, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
  res.cookie('guestId', generateGuestId(), {
    httpOnly: false,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
  return sessionId;
}

export function getOrCreateSessionId(req: AuthRequest, res: Response): string | undefined {
  if (req.user) return undefined;

  let sessionId = req.cookies?.sessionId;
  if (!sessionId) {
    sessionId = createSessionCookies(res);
  }

  if (!req.cookies?.guestId) {
    res.cookie('guestId', generateGuestId(), {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000,
    });
  }

  return sessionId;
}

export async function getCart(userId?: string, sessionId?: string) {
  let cart = null;
  if (userId) {
    cart = await Cart.findOne({ user: userId }).populate('items.product');
  } else if (sessionId) {
    cart = await Cart.findOne({ sessionId }).populate('items.product');
  }
  return cart || { items: [] };
}

export async function addToCart(
  userId: string | undefined,
  sessionId: string | undefined,
  productId: string,
  quantity: number,
  variant?: { name: string; label: string }
) {
  const product = await Product.findById(productId);
  if (!product || !product.isPublished) {
    throw new AppError('Product not found', 404);
  }

  const cartQuery = userId ? { user: userId } : { sessionId };
  let cart = await Cart.findOne(cartQuery);

  if (!cart) {
    cart = new Cart(userId ? { user: userId } : { sessionId });
  }

  const existingIndex = cart.items.findIndex((item) => {
    if (item.product.toString() !== productId) return false;
    const itemV = item.variant ? JSON.stringify(item.variant) : '{}';
    const reqV = variant ? JSON.stringify(variant) : '{}';
    return itemV === reqV;
  });

  const price = product.salePrice || product.price;
  const image = product.images?.[0]?.url;

  if (existingIndex > -1) {
    cart.items[existingIndex].quantity += quantity;
  } else {
    cart.items.push({
      product: product._id,
      name: product.name,
      price,
      quantity,
      image,
      variant,
    });
  }

  await cart.save();
  await cart.populate('items.product');
  return cart;
}

export async function updateCartItem(
  userId: string | undefined,
  sessionId: string | undefined,
  productId: string,
  quantity: number
) {
  const cartQuery = userId ? { user: userId } : { sessionId };
  const cart = await Cart.findOne(cartQuery);

  if (!cart) {
    throw new AppError('Cart not found', 404);
  }

  const item = cart.items.find((i) => i.product.toString() === productId);
  if (!item) {
    throw new AppError('Item not found in cart', 404);
  }

  if (quantity < 1) {
    cart.items = cart.items.filter(
      (i) => i.product.toString() !== productId
    ) as typeof cart.items;
  } else {
    item.quantity = quantity;
  }

  await cart.save();
  await cart.populate('items.product');
  return cart;
}

export async function removeFromCart(
  userId: string | undefined,
  sessionId: string | undefined,
  productId: string
) {
  const cartQuery = userId ? { user: userId } : { sessionId };
  const cart = await Cart.findOne(cartQuery);

  if (!cart) {
    throw new AppError('Cart not found', 404);
  }

cart.items = cart.items.filter(
      (i) => i.product.toString() !== productId
    ) as ICartItem[];

  await cart.save();
  return cart;
}

export async function clearCart(userId?: string, sessionId?: string) {
  const cartQuery = userId ? { user: userId } : { sessionId };
  const cart = await Cart.findOne(cartQuery);
  if (cart) {
    cart.items = [] as ICartItem[];
    await cart.save();
  }
  return { items: [] };
}

export async function guestSignOut(sessionId: string) {
  if (sessionId) {
    await Cart.findOneAndUpdate({ sessionId }, { $set: { items: [] } });
  }
}
