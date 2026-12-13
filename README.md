# Ticket Booking System

A simple full-stack ticket booking application built with React, Vite, Node.js and Express. It uses in-memory repositories so you can focus on the booking flow without configuring a database.

## Features
- Browse sample events and view seat availability.
- Select multiple seats and create a temporary booking.
- Seats are locked for 2 minutes while a booking is pending.
- Simulated payment confirms the booking.
- Expired pending bookings release their seats automatically.
- Duplicate seat selections and unavailable seats are rejected.

> This is an interview-learning project. State is stored in memory and resets when the server restarts. The lock is suitable for a single Node process demo, not a production multi-instance deployment. A real service needs database-level conditional updates/transactions and durable expiration processing.

## Requirements
- Node.js 18+

## Run locally
```bash
npm install
npm run install:all
npm run dev
```

Open http://localhost:5173. The API runs at http://localhost:5000.

## API
- `GET /api/events` — list events
- `GET /api/events/:eventId/seats` — list seats and their current state
- `POST /api/bookings` — lock selected seats for a user
- `POST /api/bookings/:bookingId/confirm` — simulate payment and confirm a booking
- `GET /api/bookings/:bookingId` — read booking status

Example create booking:
```json
{
  "eventId": "evt-concert",
  "userId": "demo-user",
  "seatIds": ["evt-concert-A1", "evt-concert-A2"]
}
```

## Project structure
```
client/   React UI
server/   Express API, models, services, routes, in-memory repositories
```
