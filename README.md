# SportsApp

SportsApp is a full-stack mobile platform for organizing and joining local sports events.
It helps users discover nearby matches, create their own events, join communities, chat with participants, and review other players after games.

## Overview

SportsApp combines location-aware event discovery with simple event coordination. Users can create events, select a location on a map, manage participants, chat inside the event, and leave reviews after games.

The system is built as two applications:

- **SportsApp-Frontend**: Expo + React Native mobile client
- **SportsApp-Backend**: NestJS + Prisma REST API
- **Database**: PostgreSQL

## Key Features

- JWT-based authentication (signup, login, refresh, logout)
- User profiles with avatar upload
- Sports and sport-variant support (e.g., Basketball 3v3, Football 11v11)
- Event creation with date/time validation
- Map-based location selection for event creation
- Nearby event discovery using geolocation and radius filtering
- Filters by sport and date, plus sorting by event time
- Join / leave event workflow with participant limits
- Event ownership rules (delete restrictions, owner permissions)
- In-event messaging (chat available only for participants/owner)
- Past event history (created and joined events)
- User review system (write and read ratings/comments)

## Tech Stack

### Frontend

- Expo (React Native + TypeScript)
- Expo Router
- React Query
- React Native Paper
- Axios
- Expo Location

### Backend

- NestJS (TypeScript)
- Prisma ORM
- PostgreSQL
- JWT + Passport
- Multer (avatar uploads)
- Class Validator / Class Transformer

## Backend Setup (NestJS + Prisma)

```bash
cd SportsApp-Backend
npm install
```

Create a `.env` file in `SportsApp-Backend`:

```env
DATABASE_URL=postgresql://DB_USERNAME:DB_PASSWORD@DB_HOST:5432/DB_NAME
JWT_ACCESS_SECRET=XYZ_ACCESS_SECRET
JWT_REFRESH_SECRET=XYZ_REFRESH_SECRET
ACCESS_TOKEN_EXPIRATION=15m
REFRESH_TOKEN_EXPIRATION=7d
```

Run migrations and seed data:

```bash
npx prisma migrate dev
npx prisma db seed
```

Start backend in development mode:

```bash
npm run start:dev
```

Default backend runtime:

- API host: `0.0.0.0`
- Port: `3000`
- Static uploads path: `/uploads`

## Frontend Setup (Expo React Native)

```bash
cd SportsApp-Frontend
npm install
```

Set backend host in `SportsApp-Frontend/app.json` under `expo.extra.API_URL`.
Use your machine LAN IP if you test on a physical device.

Example:

```json
"extra": {
  "API_URL": "YOUR_BACKEND_HOST_OR_LAN_IP"
}
```

Run the app:

```bash
npm run start
```

Optional platform scripts:

```bash
npm run ios
npm run android
npm run web
```

## API Modules (Backend)

- `auth` – signup, login, token refresh, logout
- `users` – profile management, avatar upload, user lookup
- `sports` – sports and variants
- `events` – create/list/filter/join/leave/delete/past events
- `messages` – event-based chat
- `reviews` – user ratings and comments

## Scripts

### Backend

```bash
npm run start:dev
npm run build
npm run test
npm run test:e2e
npm run lint
```

### Frontend

```bash
npm run start
npm run ios
npm run android
npm run web
npm run lint
```

## Data Model Summary

Core entities in Prisma:

- `Users`
- `Sports` and `SportVariants`
- `Events`
- `EventParticipants`
- `Messages`
- `Reviews`

Relationships include creator-owned events, many-to-many event participation, event-scoped chat, and reviewer/reviewed user review links.

## Notes

- Frontend and backend must run on the same reachable network when using real devices.
- Keep JWT secrets and database credentials out of version control.
- Uploaded avatars are stored in the backend `uploads/` directory and served statically.

## License

This project is currently private and intended for academic/portfolio use.
Add your preferred license before publishing publicly.
