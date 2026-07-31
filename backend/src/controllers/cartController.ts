import { Response, NextFunction } from 'express';
import { AuthRequest } from '../middleware/auth';
import {
  getOrCreateSessionId,
  getCart,
  addToCart as addToCartService,
  updateCartItem as updateCartItemService,
  removeFromCart as removeFromCartService,
  clearCart as clearCartService,
  guestSignOut as guestSignOutService,
} from '../services/cartService';

export async function getCartHandler(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const sessionId = getOrCreateSessionId(req, res);
    const cart = await getCart(req.user?._id?.toString(), sessionId);
    res.json({ success: true, data: cart });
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
    const cart = await addToCartService(
      req.user?._id?.toString(),
      sessionId,
      productId,
      quantity,
      variant
    );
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
    const cart = await updateCartItemService(
      req.user?._id?.toString(),
      sessionId,
      productId,
      quantity
    );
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
    const cart = await removeFromCartService(
      req.user?._id?.toString(),
      sessionId,
      productId
    );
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
      await guestSignOutService(sessionId);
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
    const cart = await clearCartService(req.user?._id?.toString(), sessionId);
    res.json({ success: true, data: cart });
  } catch (error) {
    next(error);
  }
}
