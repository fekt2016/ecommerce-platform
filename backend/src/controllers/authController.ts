import { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User';
import { Cart } from '../models/Cart';
import { config } from '../config';
import { AppError } from '../middleware/errorHandler';
import { AuthRequest } from '../middleware/auth';

function signToken(id: string): string {
  return jwt.sign({ id }, config.jwtSecret, { expiresIn: '7d' });
}

async function mergeGuestCart(sessionId: string | undefined, userId: string): Promise<void> {
  if (!sessionId) return;

  const guestCart = await Cart.findOne({ sessionId });
  if (!guestCart || guestCart.items.length === 0) return;

  let userCart = await Cart.findOne({ user: userId });
  if (!userCart) {
    userCart = new Cart({ user: userId, items: [] });
  }

  for (const guestItem of guestCart.items) {
    const existing = userCart.items.find(
      (i) => i.product.toString() === guestItem.product.toString()
    );
    if (existing) {
      existing.quantity += guestItem.quantity;
    } else {
      userCart.items.push(guestItem);
    }
  }

  await userCart.save();
  await Cart.deleteOne({ sessionId });
}

function sendTokenResponse(res: Response, userId: string): void {
  const token = signToken(userId);

  res.cookie('token', token, {
    httpOnly: true,
    secure: config.nodeEnv === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({ success: true, token });
}

export async function register(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { name, email, password } = req.body;

    const existing = await User.findOne({ email });
    if (existing) {
      return next(new AppError('Email already in use', 400));
    }

    const user = await User.create({ name, email, password });

    const sessionId = req.cookies?.sessionId;
    await mergeGuestCart(sessionId, user._id.toString());

    if (sessionId) {
      res.clearCookie('sessionId', {
        path: '/', httpOnly: true,
        secure: config.nodeEnv === 'production', sameSite: 'lax',
      });
      res.clearCookie('guestId', {
        path: '/',
        secure: config.nodeEnv === 'production', sameSite: 'lax',
      });
    }

    sendTokenResponse(res, user._id.toString());
  } catch (error) {
    next(error);
  }
}

export async function login(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return next(new AppError('Invalid email or password', 401));
    }

    const sessionId = req.cookies?.sessionId;
    await mergeGuestCart(sessionId, user._id.toString());

    if (sessionId) {
      res.clearCookie('sessionId', {
        path: '/', httpOnly: true,
        secure: config.nodeEnv === 'production', sameSite: 'lax',
      });
      res.clearCookie('guestId', {
        path: '/',
        secure: config.nodeEnv === 'production', sameSite: 'lax',
      });
    }

    sendTokenResponse(res, user._id.toString());
  } catch (error) {
    next(error);
  }
}

export async function logout(
  _req: AuthRequest,
  res: Response
): Promise<void> {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
  });

  res.json({ success: true, message: 'Logged out' });
}

export async function getMe(
  req: AuthRequest,
  res: Response
): Promise<void> {
  res.json({ success: true, data: req.user });
}

export async function resetPassword(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { password } = req.body;
    const { token } = req.params;

    const user = await User.findOne({
      resetPasswordToken: token,
      resetPasswordExpires: { $gt: new Date() },
    }).select('+password');

    if (!user) {
      return next(new AppError('Invalid or expired reset token', 400));
    }

    user.password = password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset successfully' });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user!._id;

    const user = await User.findById(userId).select('+password');
    if (!user) {
      return next(new AppError('User not found', 404));
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return next(new AppError('Current password is incorrect', 401));
    }

    user.password = newPassword;
    await user.save();

    res.json({ success: true, message: 'Password updated successfully' });
  } catch (error) {
    next(error);
  }
}
