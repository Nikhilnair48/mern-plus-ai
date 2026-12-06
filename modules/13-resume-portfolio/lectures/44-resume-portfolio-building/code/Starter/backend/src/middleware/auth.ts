import jwt from 'jsonwebtoken';
import type { RequestHandler } from 'express';
import { User } from '../models/User.js';
export type AuthUser = { id: string; name: string; email: string; role: string };
declare global {
  namespace Express { interface Request { user?: AuthUser } }
}
export const requireAuth: RequestHandler = async (req, res, next) => {
  let id: string;
  try {
    const payload = jwt.verify(req.cookies.session, process.env.JWT_SECRET!, { algorithms: ['HS256'] });
    if (typeof payload === 'string' || !payload.sub) throw new Error('Invalid subject');
    id = payload.sub;
  } catch {
    res.status(401).json({ error: 'Please log in.' });
    return;
  }
  const user = await User.findById(id);
  if (!user) { res.status(401).json({ error: 'Please log in.' }); return; }
  req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
  next();
};
// TODO 5: Allow only administrators. The starter denies everyone.
export const requireAdmin: RequestHandler = (_req, res, _next) => {
  res.status(403).json({ error: 'TODO 5: Implement administrator authorization.' });
};
