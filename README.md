# Know Your Constitution

An interactive, multilingual web portal turning the **Constitution of India** into plain-language, accessible learning for students, first-time voters, educators, legal experts, and everyday citizens.

## Architecture (Vercel-Ready Vite + React + Serverless MongoDB)

- **Pure Vite + React 18 + JavaScript Frontend (`src/`)**: Serves all plain-language Constitutional modules directly in the browser (Preamble, Parts I–XXII & 12 Schedules, 28+ Articles, 10 Major Amendments, 30 Scenario Quizzes, and 40 Flashcards in **English, Hindi, and Telugu**).
- **Same-Origin Vercel Serverless MongoDB Functions (`api/index.js` + `api/_lib/`)**: No separate backend hosting needed. Vercel routes `/api/*` on the same domain directly to `api/index.js`, connecting to MongoDB Atlas with cached pooling for:
  - User registration & login (`users` collection with `bcryptjs`-hashed passwords and JWT RBAC)
  - Admin approval workflow for Educator & Legal Expert accounts
  - Learning progress, streaks, and badges (`progress`)
  - Educator class codes, study lists, custom quizzes, and read-only analytics (`classes`, `quizQuestions`)
  - Legal Expert verification badges, Expert Notes, and Landmark Supreme Court cases (`articleVerifications`)
  - Admin content overrides & Contact form submissions (`customContent`, `messages`)

## Folder Structure

```
IndianConstution/
├── .env.example
├── .gitignore
├── .prettierrc
├── eslint.config.js
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── vercel.json               # Vercel Vite + /api serverless & SPA rewrites
├── vite.config.js
├── api/
│   ├── index.js              # Vercel Serverless entry point (export default app)
│   └── _lib/                 # Ignored by Vercel as endpoints; bundled into api/index.js
│       ├── app.js            # Express app (trust proxy, Helmet, CORS, Zod, rate limiting, lazy DB connect)
│       ├── authMiddleware.js # authenticate, optionalAuth, authorize(...roles), requireApproved
│       ├── db.js             # Serverless-cached Mongoose connection (MONGODB_URI)
│       ├── gamification.js   # Streaks & badge evaluation
│       └── models.js         # Mongoose schemas & indexes
├── scripts/
│   ├── dev-api.js            # Local API runner (used only by npm run dev)
│   └── seed.js               # Seeds Admin + demo Legal Expert, Educator, Citizen & CIVICS101
├── tests/
│   └── api.test.js           # Supertest + mongodb-memory-server API tests
└── src/
    ├── main.jsx
    ├── App.jsx
    ├── index.css
    ├── components/
    ├── data/
    ├── hooks/
    ├── i18n/
    ├── pages/
    ├── services/api.js
    ├── store/
    └── __tests__/
```

## Local Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env` and set your MongoDB Atlas URI and a strong `JWT_SECRET`:
   ```bash
   cp .env.example .env
   ```

3. **Seed initial Admin and demo accounts**:
   ```bash
   npm run seed
   ```
   Seeded accounts:
   - **Admin**: `admin@knowyourconstitution.in` / `Admin@Constitution2026`
   - **Legal Expert (approved)**: `expert@knowyourconstitution.in` / `Demo@1234`
   - **Educator (approved, class `CIVICS101`)**: `educator@knowyourconstitution.in` / `Demo@1234`
   - **Citizen**: `citizen@knowyourconstitution.in` / `Demo@1234`

4. **Run locally (Frontend + local MongoDB API bridge)**:
   ```bash
   npm run dev
   ```
   - Portal: `http://localhost:5173`

5. **Run all tests, lint, and production build**:
   ```bash
   npm test
   npm run lint
   npm run build
   ```

## Deploying to Vercel

This project requires **only one Vercel project** (no separate backend server needed):

1. Push this repository to GitHub / GitLab / Bitbucket and import it in **Vercel**.
2. Vercel automatically detects **Framework Preset: Vite** via `vercel.json`:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. In **Vercel Project Settings -> Environment Variables**, add:
   - `MONGODB_URI` = your MongoDB Atlas connection string (`mongodb+srv://...`)
   - `JWT_SECRET` = a strong 32+ character random secret
   - `JWT_EXPIRES_IN` = `7d`
   - *(Optional)* `ADMIN_EMAIL`, `ADMIN_PASSWORD`
4. In **MongoDB Atlas -> Network Access**, allow Vercel serverless IPs (`0.0.0.0/0`) so Vercel functions can connect.
5. Deploy — both the Vite React frontend and `/api/*` MongoDB serverless endpoints live together on your `.vercel.app` domain.
