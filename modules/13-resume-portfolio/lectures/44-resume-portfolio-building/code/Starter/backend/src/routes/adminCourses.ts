import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import { Course } from '../models/Course.js';
import { requireAuth, requireAdmin } from '../middleware/auth.js';
export const adminCoursesRouter = Router();
adminCoursesRouter.use(requireAuth, requireAdmin);
adminCoursesRouter.get('/', async (_req, res) => { res.json(await Course.find().sort({ title: 1 })); });
function courseFields(body: any) {
  const { title, category, description, prerequisites, price, modules, published } = body ?? {};
  if (![title, category, description, prerequisites].every(v => typeof v === 'string' && v.trim()) || !Number.isSafeInteger(price) || price < 100 || !Array.isArray(modules) || !modules.length || !modules.every(m => typeof m?.title === 'string' && m.title.trim() && typeof m?.content === 'string' && m.content.trim())) return null;
  return { title, category, description, prerequisites, price, modules: modules.map(m => ({ title: m.title, content: m.content })), published: published === true };
}
adminCoursesRouter.post('/', async (req, res) => {
  const fields = courseFields(req.body);
  if (!fields) { res.status(400).json({ error: 'Complete the course fields and at least one module. Minimum price is INR 1.' }); return; }
  res.status(201).json(await Course.create(fields));
});
adminCoursesRouter.patch('/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) { res.status(400).json({ error: 'Invalid course ID.' }); return; }
  const fields = Object.keys(req.body ?? {}).length === 1 && typeof req.body.published === 'boolean' ? { published: req.body.published } : courseFields(req.body);
  if (!fields) { res.status(400).json({ error: 'Complete the course fields.' }); return; }
  const course = await Course.findByIdAndUpdate(req.params.id, fields, { new: true, runValidators: true });
  if (!course) { res.status(404).json({ error: 'Course not found.' }); return; }
  res.json(course);
});
