import { Schema, model } from 'mongoose';
const itemSchema = new Schema({
  courseId: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  title: { type: String, required: true },
  price: { type: Number, required: true }
}, { _id: false });
const schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  items: [itemSchema],
  totalAmount: { type: Number, required: true },
  razorpayOrderId: { type: String, required: true, unique: true },
  paymentId: String,
  status: { type: String, enum: ['pending', 'paid'], default: 'pending', required: true }
}, { timestamps: true });
export const Order = model('Order', schema);
