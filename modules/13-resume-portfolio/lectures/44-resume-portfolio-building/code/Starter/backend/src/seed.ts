import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { User } from './models/User.js';
import { connectDB } from './db.js';
import { Course } from './models/Course.js';

const courses = [
  {
    title: 'Advanced React',
    category: 'Frontend',
    description: 'Build maintainable React interfaces with component composition, predictable state and thoughtful performance decisions.',
    prerequisites: 'Basic JavaScript and React components, props and Hooks.',
    price: 79900,
    published: true,
    modules: [
      { title: 'Designing reusable components', content: 'Start by identifying repeated UI responsibilities. Extract a component when it has a clear purpose, not simply because JSX is long. Use props for inputs and callbacks for events. Keep data fetching in the feature that owns the data. Exercise: split a course catalogue into CourseCard and CourseList components.' },
      { title: 'Choosing where state lives', content: 'Keep temporary inputs local to the component. Lift shared state to the nearest common parent. Context is useful for broadly shared values; Redux is useful when coordinated state transitions and debugging justify a store. Derive values such as totals from the underlying state instead of maintaining duplicate state.' }
    ]
  },
  {
    title: 'Backend Engineering',
    category: 'Backend',
    description: 'Develop practical REST APIs with Node.js, Express, TypeScript and MongoDB, from route design to persistence.',
    prerequisites: 'Basic JavaScript. TypeScript is introduced in the first module. Install Node.js, VS Code and MongoDB Community Server.',
    price: 99900,
    published: true,
    modules: [
      { title: 'Express and TypeScript foundations', content: 'An Express route associates an HTTP method and URL with a request handler. Middleware can handle shared concerns before a handler executes. TypeScript documents the shape of values in code but does not validate arbitrary client input at runtime. Exercise: implement GET /api/courses and inspect its JSON response.' },
      { title: 'Working with MongoDB', content: 'A Mongoose schema defines the structure of application documents. A query such as Course.find({ published: true }) selects documents that satisfy a business rule. Use projections to return only fields intended for the caller. For example, a public course catalogue should not expose paid lesson content.' }
    ]
  },
  {
    title: 'Applied AI & RAG',
    category: 'AI',
    description: 'Understand embeddings, semantic retrieval and grounded generation while designing knowledge-backed AI applications.',
    prerequisites: 'Basic JavaScript and HTTP API concepts. Familiarity with arrays and objects is helpful.',
    price: 129900,
    published: true,
    modules: [
      { title: 'From documents to embeddings', content: 'Split source documents into meaningful passages and create an embedding for each passage. Store vectors together with the passage text and useful metadata. A query must be embedded using a compatible model. Inspect retrieved passages rather than relying on a similarity score alone.' },
      { title: 'Retrieval and grounded generation', content: 'Retrieve passages relevant to a question and assemble context for the language model. A generated answer can still contain unsupported claims. Compare each important claim against the supplied passages, and communicate missing information rather than inventing details. Transactional data such as current prices belongs in authoritative application services.' }
    ]
  },
  {
    title: 'TypeScript in Practice',
    category: 'Frontend',
    description: 'Use TypeScript to make component contracts, API models and everyday application logic easier to understand and change.',
    prerequisites: 'Basic JavaScript, functions and objects.',
    price: 59900,
    published: true,
    modules: [
      { title: 'Modeling application data', content: 'Use object types to describe application data and union types to represent alternatives. A request state can distinguish idle, loading, success and error. Prefer types that make the valid states easy to understand.' },
      { title: 'Types at API boundaries', content: 'A typed HTTP response helps the editor and compiler identify incorrect property usage. It does not prove that the server returned the expected JSON. Agree on an API contract and introduce runtime checks where untrusted data makes them important.' }
    ]
  },
  {
    title: 'MongoDB for Developers',
    category: 'Database',
    description: 'Learn to model documents, express application queries and design data around actual product workflows.',
    prerequisites: 'JavaScript objects and basic backend programming.',
    price: 69900,
    published: true,
    modules: [
      { title: 'Embedding and referencing', content: 'Embed data that is small, closely related and commonly read together. Reference records with independent lifecycles or substantial reuse. A course can embed its lesson modules, while an order references the purchasing user and preserves the price at purchase.' },
      { title: 'Queries and projections', content: 'Filter records using fields that represent the requested business operation. Return only the information that a caller needs. An index can improve query performance, but it should reflect the queries the application actually performs.' }
    ]
  },
  {
    title: 'Introduction to System Design',
    category: 'Architecture',
    description: 'Translate product requirements into service boundaries, data models and practical design decisions.',
    prerequisites: 'Familiarity with frontend and backend development.',
    price: 149900,
    published: false,
    modules: [
      { title: 'Requirements before architecture', content: 'Identify actors, use cases and constraints. Choose a simple architecture that meets current requirements. Document the reasons for decisions so they can be revisited when the product changes.' },
      { title: 'Build a vertical slice', content: 'Complete one meaningful feature across the interface, API and database. Observe its behaviour and failures before adding more features. This exposes integration problems early and gives the team a demonstrable increment.' }
    ]
  }
];

try {
  await connectDB();
  for (const course of courses) {
    // Insert missing seed courses; do not overwrite existing admin edits.
    if (!await Course.exists({ title: course.title })) await Course.create(course);
  }
  await User.init();
  const email = (process.env.ADMIN_EMAIL ?? 'admin@skillshelf.local').trim().toLowerCase();
  const existing = await User.findOne({ email });
  if (existing && existing.role !== 'admin') throw new Error('Seed email belongs to a customer. Choose another admin email.');
  if (!existing) {
    const password = process.env.ADMIN_PASSWORD;
    if (!password || password.length < 8 || Buffer.byteLength(password) > 72) throw new Error('Set ADMIN_PASSWORD (8+ characters, max 72 bytes).');
    await User.create({ name: 'SkillShelf Admin', email, role: 'admin', passwordHash: await bcrypt.hash(password, 10) });
  }
  console.log('Seed complete: 6 sample courses (5 published, 1 draft on a fresh database).');
} catch (error) {
  console.error('Seeding failed:', error);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}
