import { Router } from 'express';
import type { CookieOptions } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
export const authRouter = Router();
const cookieOptions: CookieOptions = {
  httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/'
};
authRouter.post('/register', async (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (typeof name !== 'string' || !name.trim() || typeof email !== 'string' || !email.includes('@') || typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) {
    res.status(400).json({ error: 'Enter a name, email and password (8+ characters, max 72 bytes).' }); return;
  }
  const normalized = email.trim().toLowerCase();
  if (await User.exists({ email: normalized })) { res.status(409).json({ error: 'Email already registered.' }); return; }
  const passwordHash = await bcrypt.hash(password, 10);
  try { await User.create({ name: name.trim(), email: normalized, passwordHash, role: 'customer' }); }
  catch (error) {
    if ((error as { code?: number }).code === 11000) { res.status(409).json({ error: 'Email already registered.' }); return; }
    throw error;
  }
  res.status(201).json({ message: 'Account created. Please log in.' });
});
authRouter.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || Buffer.byteLength(password) > 72) { res.status(400).json({ error: 'Enter valid credentials.' }); return; }
  const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+passwordHash');
  if (!user || !await bcrypt.compare(password, user.passwordHash)) {
    res.status(401).json({ error: 'Incorrect email or password.' }); return;
  }
  const token = jwt.sign({}, process.env.JWT_SECRET!, {
    subject: user.id, algorithm: 'HS256', expiresIn: '1h'
  });
  res.cookie('session', token, { ...cookieOptions, maxAge: 60 * 60 * 1000 });
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role });
});
authRouter.get('/me', requireAuth, (req, res) => { res.json(req.user); });
authRouter.post('/logout', (_req, res) => { res.clearCookie('session', cookieOptions); res.json({ message: 'Logged out.' }); });
