# EventHub – Event Management & Ticket Booking System

A MERN full-stack platform where organizers publish events and attendees discover them, book tickets, and manage bookings.

**Live app:** https://eventhub-eight-eta.vercel.app  
**API:** https://eventhub-b2ci.onrender.com/api/health  
**GitHub:** https://github.com/Saurav2102/eventhub

**Demo logins (after `npm run seed`):** organizer `organizer@eventhub.app` / `demo123` · attendee `user@eventhub.app` / `demo123`

## Features

**Required (theme)**
- Signup / login / logout for two roles: **attendee (user)** and **organizer**
- Organizers create, edit and remove events
- Search events and filter by category, city, date range, price; sort and paginate
- Ticket booking with booking history and status (confirmed / cancelled)
- Organizer dashboard with attendee lists per event

**Extra features (beyond the brief)**
1. **Atomic seat protection** – capacity check and seat reservation happen in a single MongoDB update, so the last seat can never be oversold. Cancelling a booking releases its seats.
2. **Printable ticket with unique booking code** – ticket-stub page with a code like `EH-9F3A21BC` and a print stylesheet.
3. **Saved events (wishlist)** – attendees bookmark events for later.
4. **Revenue analytics** – organizer dashboard shows tickets sold, total revenue and a revenue-by-event chart.
5. Removing an event that already has bookings cancels the event and all its bookings instead of erasing history.

## Tech stack
React 18 (Vite), React Router, Axios, Recharts · Node.js, Express.js · MongoDB + Mongoose · JWT, bcryptjs, express-validator

## Project structure
```
eventhub/
├── server/   Express API (models, routes, middleware, seed.js)
└── client/   React app (pages, components, AuthContext)
```

## Local setup
Prerequisites: Node 18+, MongoDB locally or a MongoDB Atlas URI.

```bash
# API
cd server
cp .env.example .env        # edit MONGO_URI and JWT_SECRET
npm install
npm run seed                # optional demo data
npm run dev                 # http://localhost:5000

# Client (new terminal)
cd client
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                 # http://localhost:5173
```

## Environment variables
| File | Variable | Purpose |
|---|---|---|
| server/.env | `MONGO_URI` | MongoDB connection string |
| server/.env | `JWT_SECRET` | secret used to sign tokens |
| server/.env | `CLIENT_URL` | allowed frontend origin(s), comma separated |
| client/.env | `VITE_API_URL` | API base URL (ends with `/api`) |

## REST API
| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | /api/auth/register | public | Sign up (role: user or organizer) |
| POST | /api/auth/login | public | Log in |
| GET | /api/auth/me | logged in | Current user |
| GET | /api/events | public | Upcoming events (q, category, city, from, to, price, sort, page) |
| GET | /api/events/:id | public | Event details |
| POST | /api/events | organizer | Create event |
| PUT | /api/events/:id | owner organizer | Update event |
| DELETE | /api/events/:id | owner organizer | Delete, or cancel if it has bookings |
| GET | /api/events/mine/list | organizer | Own events with revenue |
| GET | /api/events/:id/attendees | owner organizer | Attendee list |
| GET | /api/events/saved/list | logged in | Saved events |
| POST | /api/events/:id/save | logged in | Toggle save |
| POST | /api/bookings | user | Book tickets |
| GET | /api/bookings/mine | user | Booking history |
| GET | /api/bookings/:id | owner | Single booking (ticket) |
| PUT | /api/bookings/:id/cancel | owner | Cancel booking, release seats |

## Database schema
- **User** – name, email (unique), password (hashed), role (`user|organizer`), saved[] → Event
- **Event** – organizer → User, title, description, category, venue, city, date, price, capacity, booked, image, status (`published|cancelled`). Indexes on `{status, date}` and text fields
- **Booking** – user → User, event → Event, attendeeName, tickets (1–10), totalAmount, code (unique), status (`confirmed|cancelled`)

## Authentication & authorization flow
1. Login/registration returns a JWT (7 days); the client keeps it in `localStorage` and an Axios interceptor sends it as `Authorization: Bearer`.
2. `protect` verifies the token and loads the user; `authorize('organizer')` / `authorize('user')` enforce role-based access on the server.
3. Ownership is checked in queries (`{_id, organizer: req.user._id}`), so an organizer can only manage their own events and a user only their own bookings.
4. On the client, `<Private role="...">` guards routes and the navbar adapts to the role.

## Validation & error handling
`express-validator` on all write routes, Mongoose schema constraints, a central error handler with clear JSON messages (400/401/403/404/409), and matching checks in every React form.

## Deployment (free tier)
1. **Database** – MongoDB Atlas free cluster; copy the connection string.
2. **Backend (Render)** – Web Service from the repo, root `server`, build `npm install`, start `npm start`; set `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL`.
3. **Frontend (Vercel/Netlify)** – root `client`, build `npm run build`, output `dist`; set `VITE_API_URL=https://<render-app>.onrender.com/api`. SPA rewrites are included.
4. Add both live links to the top of this README.

## Viva cheat-sheet
- *How do you prevent overbooking?* `findOneAndUpdate` with `$expr: booked + tickets <= capacity` and `$inc` is atomic; if it matches nothing, the request is rejected.
- *Why store `booked` on Event?* Fast availability checks without counting bookings each time; kept consistent on book, cancel and event removal.
- *Where is authorization enforced?* Server-side middleware (role) plus ownership filters in queries; the React guards are only for UX.
