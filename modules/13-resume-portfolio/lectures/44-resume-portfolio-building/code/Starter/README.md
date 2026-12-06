# SkillShelf — Guided starter

A prepared React + Express + MongoDB application for the final MERN + AI workshop. Layouts, styles, schemas, password hashing, session cookies, checkout and protected content are provided. Complete the five numbered exercises in order. Before completion, the public catalogue shows an instructional notice, login is not connected, cart actions are incomplete and administrator operations are denied. The backend health endpoint, registration and database seed are already implemented. No payment is simulated.

## Run locally

Node.js 22.16+, npm and local MongoDB are required. Run only one application version at a time because both use ports 3000 and 5173. This starter uses a separate database, `skillshelf_starter`, by default.

Backend terminal:

```bash
cd backend
cp .env.example .env
# Set JWT_SECRET and ADMIN_PASSWORD in .env before seeding.
npm install
npm run seed
npm run dev
```

Generate JWT_SECRET with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Set a local administrator password of at least eight characters and no more than 72 bytes. The default seeded administrator email is `admin@skillshelf.local`.

Frontend terminal:

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open http://localhost:5173 (the configured origin). `curl http://localhost:3000/api/health` should return `{"status":"ok"}`. Before exercise 1 the catalogue API intentionally returns 501.

## Guided exercises

| TODO | File | Requirement |
|---|---|---|
| 1 | backend/src/routes/courses.ts | Return published courses without paid module content. |
| 2 | frontend/src/pages/customer/CataloguePage.tsx | Fetch courses from Express and handle loading/error states. |
| 3 | frontend/src/context/AuthContext.tsx | Connect login and update shared user state. |
| 4a–c | frontend/src/store/cartSlice.ts | Add/remove items and derive the total. |
| 5 | backend/src/middleware/auth.ts | Allow admins; reject customers. |

After TODO 1–2, five courses should appear on a fresh database. After TODO 3, register/login as a customer. After TODO 4, check the cart count and total. After TODO 5, log in as administrator and publish a draft. The instructor will then walk through the provided checkout and protected course implementation.

## Payments

Set Razorpay Test Mode key ID and key secret in `backend/.env` only, enable automatic capture, and restart Express. Use only test payment methods. Without test credentials, checkout returns an explicit 503. Do not commit secrets. If verification fails after completing a payment, use Retry verification in the cart without refreshing or paying again. Webhooks and reconciliation after a page reload are intentionally outside this workshop.

## Verification status

Reconstructed from the saved source, deck and instructor notes. Source syntax and consistency checked; dependency installation, MongoDB execution and a live test transaction have not been verified in the authoring environment. Direct dependencies are pinned; transitive versions still require generated lockfiles. Once lockfiles are available, share the matching frontend and backend lockfiles with the completed reference and use `npm ci`. Use `npm run typecheck` in each project and `npm run build` in the frontend once dependencies are installed.

Checkout compares the cart’s displayed total (in paise) with the current database total before creating a gateway order. If they differ, remove the stale selections and re-add them from the course details. The server always determines the amount. Order creation and verification use a 45-second client timeout; other API requests retain the 10-second default.
