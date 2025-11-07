Backend v2 - Ticketing MVP

Features added in v2:
- Google OAuth scaffold (Passport) — requires GOOGLE_CLIENT_ID & SECRET set in .env
- Socket.IO for live updates (tickets broadcast on create/update)
- Comments endpoint: POST /api/tickets/:id/comments
- Assignment and roles support (x-role header or session role)
- Seed script to create sample tickets
- Basic tests with Jest + Supertest

Setup:
1. Copy `.env.example` to `.env` and fill MONGO_URI. For Google OAuth, set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.
2. npm install
3. npm run seed (optional) to seed sample data
4. npm run dev
