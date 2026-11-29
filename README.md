# Tour Booking – API

REST API for a tour booking website: browse and search tours, read and write reviews, and book trips.

**Live API:** https://merntourproject.vercel.app/api/v1/tours

**Frontend:** [Tour-Booking-Project-Frontend](https://github.com/xeetriaman/Tour-Booking-Project-Frontend)

## Tech stack
Node.js, Express, MongoDB (Mongoose), JWT auth, bcrypt, cookie-parser, CORS

## API
| Route | Purpose |
|---|---|
| `POST /api/v1/auth/register`, `/login` | Sign up and log in |
| `/api/v1/tours` | Tour CRUD, `search/getTourBySearch`, `search/getFeaturedTours`, `search/getTourCount` |
| `/api/v1/review/:tourId` | Add a review to a tour |
| `/api/v1/booking` | Create and view bookings |
| `/api/v1/users` | User management |

## Security
- Login is an httpOnly cookie; tour changes and the full user and booking lists are admin-only, and users can only reach their own account and bookings.
- Every write uses an allow-list of fields, so nobody can make themselves an admin; bookings and reviews always take the user from the login.
- Passwords are hashed with bcrypt and never returned; input is validated, search text is matched literally, and one error handler returns clean JSON.

## Project structure
```
index.js        app setup, routes, error handling
routes/         URL → controller wiring and auth guards
controllers/    request handling and validation
middleware/     authentication, role checks, errors
models/         Mongoose schemas
seed/           starter tours loaded on first connect
utils/          shared HTTP helpers
tests/          node:test suite
```

## Run locally
```bash
npm ci
cp .env.example .env   # add your MongoDB URI and a JWT secret
npm run dev            # http://localhost:8000
npm test
```
