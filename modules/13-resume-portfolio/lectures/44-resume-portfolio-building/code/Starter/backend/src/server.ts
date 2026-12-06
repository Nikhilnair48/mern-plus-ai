import 'dotenv/config';
import express from 'express';
import cookieParser from 'cookie-parser';
import { authRouter } from './routes/auth.js';
import { adminCoursesRouter } from './routes/adminCourses.js';
import { ordersRouter, adminOrdersRouter } from './routes/orders.js';
import type { ErrorRequestHandler } from 'express';
import { connectDB } from './db.js';
import { coursesRouter } from './routes/courses.js';

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use('/api', (req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && req.get('Origin') !== (process.env.APP_ORIGIN ?? 'http://localhost:5173')) {
    res.status(403).json({ error: 'Origin not allowed.' }); return;
  }
  next();
});

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});
app.use('/api/courses', coursesRouter);
app.use('/api/auth', authRouter);
app.use('/api/admin/courses', adminCoursesRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/admin/orders', adminOrdersRouter);

const handleError: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Something went wrong on the server.' });
};
app.use(handleError);

try {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) throw new Error("Set JWT_SECRET to a random secret of at least 32 characters.");
  await connectDB();
  const port = Number(process.env.PORT ?? 3000);
  app.listen(port, '127.0.0.1', () => {
    console.log(`SkillShelf API running at http://127.0.0.1:${port}`);
  });
} catch (error) {
  console.error('Could not start the server:', error);
  process.exit(1);
}
