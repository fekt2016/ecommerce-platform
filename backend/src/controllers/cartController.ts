import { Response, NextFunction } from 'express';
import crypto from 'crypto';
import { Cart } from '../models/Cart';
import { Product } from '../models/Product';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

function generateGuestId(): string {
  const letters = Math.random().toString(36).substring(2, 5);
  const digits = Math.floor(Math.random() * 900) + 100;
  return `guest-${letters}-${digits}`;
}

function getOrCreateSessionId(req: AuthRequest, res: Response): string | undefined {
  if (req.user) return undefined;

  let sessionId = req.cookies?.sessionId;
  if (!sessionId) {
    sessionId = crypto.randomUUID();
    res.cookie('sessionId', sessionId, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });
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

export async function getCart(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    let cart = null;

    if (req.user) {
      cart = await Cart.findOne({ user: req.user._id }).populate('items.product');
    } else {
      const sessionId = getOrCreateSessionId(req, res);
      cart = await Cart.findOne({ sessionId }).populate('items.product');
    }

    res.json({ success: true, data: cart || { items: [] } });
  } catch (error) {
    next(error);
  }
}

export async function addToCart(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { productId, quantity = 1, variant } = req.body;
    const sessionId = getOrCreateSessionId(req, res);

    const product = await Product.findById(productId);
    if (!product || !product.isPublished) {
      return next(new AppError('Product not found', 404));
    }

    const cartQuery = req.user
      ? { user: req.user._id }
      : { sessionId };

    let cart = await Cart.findOne(cartQuery);

    if (!cart) {
      cart = new Cart(req.user ? { user: req.user._id } : { sessionId });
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
        product: product._id as any,
        name: product.name,
        price,
        quantity,
        image,
        variant,
      });
    }

    await cart.save();

    await cart.populate('items.product');

    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
}

export async function updateCartItem(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { quantity } = req.body;
    const { productId } = req.params;
    const sessionId = getOrCreateSessionId(req, res);

    const cartQuery = req.user
      ? { user: req.user._id }
      : { sessionId };

    const cart = await Cart.findOne(cartQuery);
    if (!cart) {
      return next(new AppError('Cart not found', 404));
    }

    const item = cart.items.find(
      (i) => i.product.toString() === productId
    );

    if (!item) {
      return next(new AppError('Item not found in cart', 404));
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

    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
}

export async function removeFromCart(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { productId } = req.params;
    const sessionId = getOrCreateSessionId(req, res);

    const cartQuery = req.user
      ? { user: req.user._id }
      : { sessionId };

    const cart = await Cart.findOne(cartQuery);
    if (!cart) {
      return next(new AppError('Cart not found', 404));
    }

    cart.items = cart.items.filter(
      (i) => i.product.toString() !== productId
    ) as any;

    await cart.save();

    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
}

export async function guestSignOut(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const sessionId = req.cookies?.sessionId;
    if (sessionId) {
      await Cart.findOneAndUpdate({ sessionId }, { $set: { items: [] } });
    }

    res.clearCookie('sessionId', {
      path: '/',
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });
    res.clearCookie('guestId', {
      path: '/',
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
    });

    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
}

export async function clearCart(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const sessionId = getOrCreateSessionId(req, res);

    const cartQuery = req.user
      ? { user: req.user._id }
      : { sessionId };

    const cart = await Cart.findOne(cartQuery);
    if (cart) {
      cart.items = [] as any;
      await cart.save();
    }

    res.json({ success: true, data: { items: [] } });
  } catch (error) {
    next(error);
  }
}
