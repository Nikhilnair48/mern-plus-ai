import { Router } from 'express';
import { isValidObjectId } from 'mongoose';
import { Order } from '../models/Order.js';
import { requireAuth } from '../middleware/auth.js';
import { Course } from '../models/Course.js';

export const coursesRouter = Router();

// Public catalogue: no paid learning content in the response.
coursesRouter.get('/', async (_req, res) => {
  const courses = await Course.find({ published: true })
    .select('title category description prerequisites price modules.title')
    .sort({ title: 1 });
  res.json(courses);
});

coursesRouter.get('/:id', async (req, res) => {
  if (!isValidObjectId(req.params.id)) {
    res.status(400).json({ error: 'Invalid course ID.' });
    return;
  }

  const course = await Course.findOne({ _id: req.params.id, published: true })
    .select('title category description prerequisites price modules.title');

  if (!course) {
    res.status(404).json({ error: 'Course not found.' });
    return;
  }

  res.json(course);
});

// Published status controls sales, not previously purchased access.
coursesRouter.get('/:id/content', requireAuth, async (req, res) => {
  if (!isValidObjectId(req.params.id)) { res.status(400).json({ error: 'Invalid course ID.' }); return; }
  const ownsCourse = req.user!.role === 'admin' || await Order.exists({
    userId: req.user!.id, status: 'paid', 'items.courseId': req.params.id
  });
  if (!ownsCourse) { res.status(403).json({ error: 'Purchase this course to access its lessons.' }); return; }
  const course = await Course.findById(req.params.id);
  if (!course) { res.status(404).json({ error: 'Course not found.' }); return; }
  res.json(course);
});
