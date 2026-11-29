# Tour-Booking-Project-Backend

REST API for the tour booking app: Node.js, Express, MongoDB (Mongoose), JWT auth. Frontend: `xeetriaman/Tour-Booking-Project-Frontend`.

## Skills

- `ponytail` (`.claude/skills/ponytail`): on every code change. Smallest complete change, reuse what exists.

## Commands

- `npm ci`, then `npm test` before every push. Do not push failing tests.

## Rules

- Layers stay separate: `routes/` wire URLs to `controllers/`, data shapes live in `models/`, auth in `middleware/`, shared helpers in `utils/`, seed data in `seed/`.
- Robust by default: validate every request body and id at the route, check the user's role and ownership on every protected route, return clear status codes, and send errors through one error handler that never leaks stack traces or internals.
- Never return password hashes or tokens in responses. Config comes from environment variables (`.env.example` lists them); never commit secrets.
- Senior-level, simple code: async/await, small functions, clear names, no dead code, no new dependency without a reason.
- Never mention AI assistance. Commit as "Aman Chhetri <amanchhetri.aus@gmail.com>".
