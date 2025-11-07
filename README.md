Ticketing System MVP v2

What's new in v2:
- Google OAuth scaffold (Passport). Set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET in backend/.env to enable real OAuth.
- Socket.IO for live updates between backend and frontend.
- Ticket details view, comments, and assignment/roles support.
- Proper Tailwind setup (tailwind.config.js + postcss) for production builds.
- Seed script to create sample tickets and basic jest test placeholder.

Important: You still need to provide MongoDB Atlas URI in backend/.env for persistence and to run seed script. For OAuth, set CLIENT ID/SECRET and ensure callback URL configured in Google console (default callback: /auth/google/callback).

After unzipping:
- Backend:
  cd backend
  cp .env.example .env
  set MONGO_URI and (optionally) GOOGLE_CLIENT_ID & GOOGLE_CLIENT_SECRET and CLIENT_ORIGIN
  npm install
  npm run seed (optional)
  npm run dev

- Frontend:
  cd client
  npm install
  npm start



## v2.2 Fixes
- Frontend: Safe rendering guard with `Array.isArray(tickets)` and console logging of fetched data.
- Frontend: Socket cleanup simplified to `socket.disconnect()` on unmount.
- Backend: `/api/tickets` returns `[]` on error to keep response shape consistent.
- Dependency fixes: Tailwind 3.4.14 (client), Supertest 6.3.4 (backend).
