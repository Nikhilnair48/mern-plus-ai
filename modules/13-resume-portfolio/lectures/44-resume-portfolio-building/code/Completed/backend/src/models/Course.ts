import { Schema, model } from 'mongoose';

const moduleSchema = new Schema({
  title: { type: String, required: true },
  content: { type: String, required: true }
}, { _id: false });

const courseSchema = new Schema({
  title: { type: String, required: true },
  category: { type: String, required: true },
  description: { type: String, required: true },
  prerequisites: { type: String, required: true },
  price: { type: Number, required: true }, // integer paise
  modules: [moduleSchema],
  published: { type: Boolean, default: false }
}, { timestamps: true });

export const Course = model('Course', courseSchema);
