import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import { createHmac, timingSafeEqual } from 'node:crypto';
import Razorpay from 'razorpay';
import { Course } from '../models/Course.js';
import { Order } from '../models/Order.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
export const ordersRouter = Router();
export const adminOrdersRouter = Router();
function gatewayConfig() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const secret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId?.startsWith('rzp_test_') || !secret) return null;
  return { keyId, secret, gateway: new Razorpay({ key_id: keyId, key_secret: secret }) };
}
ordersRouter.use(requireAuth);
ordersRouter.get('/mine', async (req, res) => { res.json(await Order.find({ userId: req.user!.id }).sort({ createdAt: -1 })); });
ordersRouter.post('/', async (req, res) => {
  if (req.user!.role !== 'customer') { res.status(403).json({ error: 'Use a customer account to purchase courses.' }); return; }
  const { courseIds, displayedTotal } = req.body ?? {};
  if (!Array.isArray(courseIds) || !courseIds.length || !courseIds.every(id => typeof id === 'string' && isValidObjectId(id)) || new Set(courseIds.map(id => id.toLowerCase())).size !== courseIds.length || !Number.isSafeInteger(displayedTotal)) {
    res.status(400).json({ error: 'Invalid cart.' }); return;
  }
  const courses = await Course.find({ _id: { $in: courseIds }, published: true });
  if (courses.length !== courseIds.length) { res.status(409).json({ error: 'A selected course is unavailable. Update your cart.' }); return; }
  if (await Order.exists({ userId: req.user!.id, status: 'paid', 'items.courseId': { $in: courseIds } })) { res.status(409).json({ error: 'You already own a selected course. Remove it from the cart.' }); return; }
  const items = courses.map(course => ({ courseId: course._id, title: course.title, price: course.price }));
  const totalAmount = items.reduce((sum, item) => sum + item.price, 0);
  if (totalAmount !== displayedTotal) { res.status(409).json({ error: 'Course prices changed. Remove and re-add the courses before checkout.' }); return; }
  const config = gatewayConfig();
  if (!config) { res.status(503).json({ error: 'Razorpay Test Mode is not configured.' }); return; }
  const { gateway, keyId } = config;
  const gatewayOrder = await gateway.orders.create({ amount: totalAmount, currency: 'INR' });
  const order = await Order.create({ userId: req.user!.id, items, totalAmount, razorpayOrderId: gatewayOrder.id, status: 'pending' });
  res.status(201).json({ id: order.id, keyId, amount: totalAmount, gatewayOrderId: gatewayOrder.id });
});
ordersRouter.post('/:id/verify', async (req, res) => {
  if (!isValidObjectId(req.params.id)) { res.status(400).json({ error: 'Invalid order ID.' }); return; }
  const order = await Order.findOne({ _id: req.params.id, userId: req.user!.id });
  if (!order) { res.status(404).json({ error: 'Order not found.' }); return; }
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body ?? {};
  if (razorpay_order_id !== order.razorpayOrderId || typeof razorpay_payment_id !== 'string' || typeof razorpay_signature !== 'string' || !/^[a-f0-9]{64}$/i.test(razorpay_signature)) { res.status(400).json({ error: 'Invalid payment details.' }); return; }
  const config = gatewayConfig();
  if (!config) { res.status(503).json({ error: 'Razorpay Test Mode is not configured.' }); return; }
  const { gateway, secret } = config;
  const expected = createHmac('sha256', secret).update(`${order.razorpayOrderId}|${razorpay_payment_id}`).digest('hex');
  const received = Buffer.from(razorpay_signature, 'hex');
  const expectedBytes = Buffer.from(expected, 'hex');
  if (received.length !== expectedBytes.length || !timingSafeEqual(received, expectedBytes)) { res.status(400).json({ error: 'Payment signature could not be verified.' }); return; }
  if (order.status === 'paid') {
    if (order.paymentId !== razorpay_payment_id) { res.status(409).json({ error: 'Order has already been paid.' }); return; }
    res.json({ status: 'paid' }); return;
  }
  const payment = await gateway.payments.fetch(razorpay_payment_id);
  if (payment.order_id !== order.razorpayOrderId || payment.status !== 'captured' || Number(payment.amount) !== order.totalAmount || payment.currency !== 'INR') {
    res.status(409).json({ error: 'Payment not yet confirmed. Retry verification without paying again.' }); return;
  }
  const result = await Order.updateOne({ _id: order._id, status: 'pending' }, { $set: { status: 'paid', paymentId: razorpay_payment_id } });
  if (!result.modifiedCount && !await Order.exists({ _id: order._id, status: 'paid', paymentId: razorpay_payment_id })) { res.status(409).json({ error: 'Order status changed. Contact support.' }); return; }
  res.json({ status: 'paid' });
});
adminOrdersRouter.use(requireAuth, requireAdmin);
adminOrdersRouter.get('/', async (_req, res) => {
  res.json(await Order.find().populate('userId', 'name email').sort({ createdAt: -1 }));
});
