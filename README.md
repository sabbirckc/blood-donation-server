# CrimsonPulse — Blood Donation Server

## Purpose

Modular Express.js and MongoDB backend API for the CrimsonPulse Blood Donation Application, handling JWKS JWT verification, role-based access control, donor search, blood donation request workflows, funding records, dashboard statistics, contact inquiries, and the AI blood donation chatbot.

## Live URL

- **Client Live Site:** https://blood-donation-rho-orcin.vercel.app

## Key Features

- BetterAuth JWKS JWT verification (`jose`) and role-based middleware (`admin`, `volunteer`, `donor`)
- User profile management, public donor search, and Admin user status/role controls
- Blood donation request CRUD with status filtering, pagination, donation confirmation, and strict Volunteer status-only permissions
- Funding ledger with idempotent transaction recording and total funding aggregation
- Admin & Volunteer dashboard summary stats and Daily/Weekly/Monthly request trend aggregations
- AI blood donation assistant endpoint with Gemini/OpenAI support and medical-safe fallback

## NPM Packages Used

- `express`
- `mongodb`
- `jose`
- `better-auth`
- `stripe`
- `cors`
- `dotenv`
