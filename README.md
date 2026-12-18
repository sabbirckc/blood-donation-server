# CrimsonPulse — Blood Donation Application (Server)

Modular **Express.js + MongoDB + BetterAuth + JWT** backend API for the **CrimsonPulse** Blood Donation Application.

## Live URL

- **API Live URL:** _Add your deployed backend URL here_
- **Client Repository:** https://github.com/sabbirckc/blood-donation

## Purpose

Provides secure, role-based REST APIs and authentication for donor registration, blood donation request workflows, admin user governance, Stripe funding payments, dashboard analytics aggregations, contact inquiries, and an AI blood donation assistant.

## Modular Architecture

```text
index.js
src/
  app.js
  config/
    env.js
    db.js
    auth.js          # BetterAuth + MongoDB Adapter
  middlewares/
    auth.middleware.js
    error.middleware.js
  modules/
    auth/            # JWT issuance & session verification (/api/jwt)
    users/           # Profile, public donor search, admin user management (/api/users)
    donation-requests/ # Public pending, CRUD, donate, status transitions (/api/donation-requests)
    funding/         # Stripe PaymentIntent & funding ledger (/api/funding)
    stats/           # Summary metrics & daily/weekly/monthly charts (/api/stats)
    chatbot/         # AI blood donation assistant (/api/chatbot)
    contact/         # Public contact form storage (/api/contact)
```

## Key Features

- **BetterAuth + MongoDB Adapter** mounted at `/api/auth/*` with custom user fields (`role`, `status`, `bloodGroup`, `district`, `upazila`).
- **JWT Verification & Role-Based Guards** (`verifyToken`, `requireRole`, `requireActiveUser`) protecting all private APIs and immediately enforcing live MongoDB role/status changes.
- **Donation Request Lifecycle:** Server-enforced `pending` default status, blocked-user restriction on creation, `pending → inprogress` donation confirmation, and strict Admin vs. Volunteer vs. Donor permissions.
- **Stripe Funding Integration:** Creates Stripe `PaymentIntent`s and records verified contributions in MongoDB.
- **Dashboard Analytics:** Aggregated summary counts + Daily (7d), Weekly (4w), and Monthly (6m) request vs. completed chart series.
- **AI Blood Donation Chatbot:** Supports Gemini (`GEMINI_API_KEY`) or OpenAI (`OPENAI_API_KEY`) with a medical-safe built-in blood donation knowledge fallback.

## NPM Packages Used

- `express` (v5)
- `mongodb`
- `better-auth`
- `jsonwebtoken`
- `stripe`
- `cors`
- `dotenv`

## Environment Variables (`.env`)

See [.env.example](./.env.example):

```env
PORT=8000
NODE_ENV=development
MONGODB_URI=your_mongodb_connection_string
DB_NAME=blood_donation_db
CLIENT_URL=http://localhost:3000
SERVER_URL=http://localhost:8000
BETTER_AUTH_SECRET=your_32_char_secret
JWT_SECRET=your_jwt_secret
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
GEMINI_API_KEY=
OPENAI_API_KEY=
```

## Local Development

```bash
npm install
npm run dev
```

Server starts on `http://localhost:8000`.
