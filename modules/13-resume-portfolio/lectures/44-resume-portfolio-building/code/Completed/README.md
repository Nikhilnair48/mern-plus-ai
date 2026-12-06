# SkillShelf — Completed reference application

This is the completed-feature source reference for the final MERN + AI workshop, reconstructed from the saved Batch 1 source, retained teaching notes and final deck. Live MongoDB and payment verification is still pending. The companion `Starter` contains the same application with five focused guided exercises. Its README lists the exercises in teaching order. Run one version at a time (same ports, separate default database names).

## What is included

- React + TypeScript + Vite + Tailwind storefront, with catalogue and course-detail routes.
- Express + TypeScript API, Mongoose and local MongoDB.
- Six sample courses, including substantive lesson text. Five are published; one is a draft on a fresh database.
- Public endpoints return course metadata and module titles, not paid content.

Registration, login, logout, Auth Context, admin course management, Redux cart, Razorpay test checkout, order listing and protected course access are implemented.

## Run locally

Prerequisites: Node.js 22.16+ and a running MongoDB Community Server. Node packages must be installed with registry access. A Razorpay Test Mode account is required only to exercise checkout. All other workflows can run without payment credentials.

For an existing local MongoDB service, confirm it is running. If `mongosh` is installed:

```bash
mongosh --eval 'db.adminCommand({ ping: 1 })'
```

Use two terminal tabs, from the project root.

Terminal 1 — backend:

```bash
cd backend
cp .env.example .env
# Edit .env: set JWT_SECRET (generate using the command below) and ADMIN_PASSWORD.
npm ci
npm run seed
npm run dev
```

Terminal 2 — frontend:

```bash
cd frontend
cp .env.example .env
npm ci
npm run dev
```

Generate a local secret with `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"` and set it as `JWT_SECRET` in the backend `.env`. Set a local admin password (8+ characters, at most 72 bytes) before seeding; the seed never changes an existing account password or promotes an existing customer. The default admin email is `admin@skillshelf.local`. Use the seeded credentials only locally.

Open http://localhost:5173 (use this exact origin, or set `APP_ORIGIN` to your actual frontend origin). Use the default backend port 3000. If changing it, update the target in `frontend/vite.config.ts` as well.

The seed inserts courses by title if missing, rather than replacing existing data. Use a fresh `skillshelf` database for the expected sample counts. The sample course titles are seed identifiers, not a production data migration strategy.

## Quick local check

```bash
curl http://localhost:3000/api/health
curl http://localhost:3000/api/courses
curl http://localhost:5173/api/courses
```

Expected: `{"status":"ok"}`, five published courses on a fresh seed, and equivalent catalogue data through Vite's proxy. Click any course to view its detail route. The public responses include each module's title but no `content` field. The draft Introduction to System Design is not displayed.

For a simple debugging demonstration, stop Express and refresh the catalogue; it should show a loading error. Start Express and refresh again. Use the Network tab to trace the failing and successful requests.

Optional local compilation check: `npm run typecheck` in each project, and `npm run build` in the frontend.

## Authentication and administration check (once dependencies are installed)

Register a customer in the browser, log in, refresh to restore identity, then log out. Log in as the seeded administrator, create a draft and publish it; check the catalogue in another browser session. Unpublish it and check that it disappears. The following API commands show authentication and authorization separately. Use the same origin and cookie jar throughout the example, and enter a registered customer email/password using the browser or your API client (do not commit secrets).

```bash
curl -i http://localhost:5173/api/admin/courses
# Expected: 401
# After logging in as customer using an API client or obtaining its cookie jar:
curl -i -b customer.cookies http://localhost:5173/api/admin/courses
# Expected: 403
```

For API-client POST/PATCH requests, set `Origin: http://localhost:5173`. A browser navigating this origin will attach the header for these requests; the backend rejects other origins to protect cookie-authenticated writes. Use HTTPS and `NODE_ENV=production` for secure cookies in a deployed same-origin setup. Rate limiting, password reset and token revocation are production extensions.

## Payment setup and demonstration

1. In the Razorpay dashboard, generate **Test Mode** API keys and enable automatic payment capture for the test checkout.
2. Set `RAZORPAY_KEY_ID` (`rzp_test_...`) and `RAZORPAY_KEY_SECRET` in `backend/.env`. Restart Express. Do not put the secret in frontend configuration or commit it to Git. Live keys are deliberately rejected.
3. Register a customer, browse a course, add it to the cart and select Pay with Razorpay. Use a test payment method provided in the Razorpay checkout. No real money should be transferred.
4. After capture and server verification, My learning should list the purchased course. Open the course reader. Log in as a different customer and try the same reader URL; the content API should respond with 403. Admin orders should show the paid order.
5. Cancel a test checkout and observe that the order remains pending; it does not unlock course content. If confirmation has returned but the server cannot verify it yet, use **Retry verification** in the cart without refreshing or paying again.

If test credentials are absent, checkout returns an explicit 503. No simulated payment success is provided. The browser needs internet access to the hosted checkout and the server needs access to Razorpay's API. See https://razorpay.com/docs/payments/payment-gateway/web-integration/standard/integration-steps/ for the provider flow.

Scope: cart is in-memory, and verification retry is available in the current page only. Abandoned checkout, page reload after capture, concurrent duplicate purchase attempts, refunds and webhook-based reconciliation require further production work. If a payment completes but the page is lost, do not pay again; inspect the test payment in the gateway dashboard. Paid order records serve as access grants; no separate enrollment collection is needed.

## Scope and verification

Matching backend and frontend lockfiles are included in both versions. Installation with `npm ci`, backend and frontend typechecks, and the frontend production build have passed. Live MongoDB integration and a Razorpay test transaction have not been verified here.

Checkout compares the cart’s displayed total (in paise) with the current database total before creating a gateway order. If they differ, remove the stale selections and re-add them from the course details. The server always determines the amount. Order creation and verification use a 45-second client timeout; other API requests retain the 10-second default.
