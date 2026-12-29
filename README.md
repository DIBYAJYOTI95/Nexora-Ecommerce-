# NEXORA — MERN E-Commerce

NEXORA is a full-stack e-commerce project with a React/Vite frontend and an Express/Mongoose backend.

## What the code currently provides

- React 18, Vite, Redux Toolkit, React Router, Tailwind CSS, Framer Motion, Lucide, and Recharts.
- Express REST API, MongoDB/Mongoose models, JWT bearer/cookie auth, bcrypt password hashing, RBAC, Helmet, CORS, and rate limiting.
- Zod request-body validation with strict unknown-field rejection for auth/profile/address, cart, order, review, coupon, and product routes.
- Login/register throttling: 10 attempts per 15 minutes per IP.
- Product search/filter/sort/pagination, escaped regular-expression inputs, and a maximum requested page size of 100.
- Cart sync, coupon application, server-calculated pricing/tax/shipping, stock checks, order creation, cancellation, and stock restoration.
- Checkout saved-address selection with default preselection, new-address entry, required-field validation, and a demo payment record only.
- Demo payment: no card details are collected, no money is charged, and no payment gateway is contacted.
- Order state-machine transitions and customer/admin order actions.
- Admin dashboard metrics from MongoDB. Revenue and AOV exclude `Cancelled` and `Returned`; monthly revenue/orders use real orders from the current and previous five calendar months.
- Admin pages and Recharts charts are loaded with `React.lazy` and `Suspense`.
- API tests using Node test, Supertest, and MongoDB Memory Server.
- Production Express static serving of `frontend/dist`, SPA fallback, JSON 404 for unknown `/api` routes, and Helmet CSP for local/external product images and Google Fonts.

## Demo accounts

The seed script creates these public demo accounts only for development/demo use:

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@nexora.com` | `Admin@123` |
| Customer | `user@nexora.com` | `User@123` |

The seed script refuses to run when `NODE_ENV=production`. The normal production server does not automatically seed.

## Local setup

Prerequisites:

- Node.js 18 or newer
- npm 9 or newer
- MongoDB locally, or use the development MongoMemoryServer fallback

Install:

```bash
cd backend
npm install
cd ../frontend
npm install
```

Copy the environment template:

```bash
cp backend/.env.example backend/.env
```

Set a unique `JWT_SECRET` of at least 32 characters. The placeholder in `.env.example` is intentionally rejected by the server.

Development database behavior:

- If `MONGO_URI` connects, the backend uses that MongoDB.
- If it fails in development, `db.js` attempts MongoDB Memory Server.
- In production, a database connection failure exits instead of using the memory server.

Seed development/demo data:

```bash
cd backend
npm run seed
```

Run:

```bash
# Terminal 1
cd backend
npm run dev

# Terminal 2
cd frontend
npm run dev
```

Frontend: `http://localhost:5173`  
Backend API: `http://localhost:5000/api`

## Tests and builds

Backend:

```bash
cd backend
npm test
```

The test suite includes existing unit tests and API tests for register/login, admin access control, cart/coupon/order creation, insufficient stock, cancellation stock restoration, and a literal `(` search.

Frontend:

```bash
cd frontend
npm run build
```

## Single-service production deployment

The root package scripts support a single Express service that serves `frontend/dist`.

Render settings:

- Build command: `npm run build`
- Start command: `npm start`
- Runtime: Node
- Environment: `NODE_ENV=production`
- `MONGO_URI`: MongoDB Atlas connection string
- `JWT_SECRET`: a unique random string of at least 32 characters
- `JWT_EXPIRE`: for example `30d`
- `CLIENT_URL`: public Render URL, for example `https://nexora.onrender.com`
- `PORT`: leave unset on Render; the platform supplies it

MongoDB Atlas:

1. Create a cluster and database user.
2. Allow the Render service network access in Atlas.
3. Copy the Atlas connection string into `MONGO_URI`.
4. Keep the database name in the URI, for example `/nexora`.

Render:

1. Create a Web Service from this repository.
2. Set the build/start commands above.
3. Add the environment variables.
4. Deploy.
5. Open `/api/health` to check the API.
6. Open `/` to check the React SPA.

The root build installs backend/frontend dependencies, installs frontend development dependencies for Vite, and builds `frontend/dist`. The root start runs the Express server.

In production, Express serves `frontend/dist`. An SPA route falls back to `index.html`; unknown `/api` routes still return JSON 404.

## Environment

`backend/.env.example` contains development values. `.env.example` at the repository root is an additional template. Use a real secret in deployment.

Required:

- `MONGO_URI`
- `JWT_SECRET`

Optional:

- `PORT`
- `NODE_ENV`
- `JWT_EXPIRE`
- `CLIENT_URL`
- `SERVER_URL`

## Security and deployment notes

- `JWT_SECRET` must be at least 32 characters and cannot be the example placeholder.
- Production seeding is blocked.
- Checkout payment is demo-only; no real card or gateway integration exists.
- Stripe and Razorpay dependencies/environment variables were removed.
- `npm audit fix` was run in backend and frontend without `--force`. Remaining findings require breaking dependency upgrades and are reported by the final project summary.
