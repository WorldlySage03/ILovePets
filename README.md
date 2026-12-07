# ILovePets

A unified pet adoption, buy/sell and street-animal rescue platform for Bangladesh.
Course project, International Islamic University Chittagong (IIUC).

Stack: React 18, Vite, React Router 6, Tailwind CSS 3, lucide-react.
Planned backend: Node.js + Express, MongoDB Atlas (Mongoose), Firebase Authentication and Storage.

## Status

Only the **frontend** (`client/`) is built. It runs entirely on mock data stored in the browser
(`localStorage`), so it works without any backend. See `docs/FRONTEND_PLAN.md` for the full plan,
route map, data models and the backend hand-off notes.

## Run it

```bash
cd client
npm install
npm run dev        # http://localhost:5173
npm run build      # production build
```

To reset the demo data, clear this site's storage in your browser (DevTools > Application > Local storage).

## Demo accounts

Use the buttons on the login page, or log in with any password:

| Role | Email |
| --- | --- |
| Adopter / Buyer | `buyer@ilovepets.bd` |
| Seller / Shelter | `seller@ilovepets.bd` |
| Admin | `admin@ilovepets.bd` |

The demo buyer's saved location is GEC Circle, Chattogram, so two rescue alerts (within 3 km) are waiting.

## Main features

- One listing model for **adoption** (free) and **sale** (BDT), with filters, search, sort and medical-record tags
- **Favorites**, plus **adoption/purchase requests** that sellers approve or reject
- **Stray reporting** with urgency, location, photo and a pending -> in progress -> rescued timeline
- **Saved location + rescue alerts** for open reports within 3 km (GPS or city/area picker)
- Role dashboards: buyer, seller (listing form, requests) and admin (moderation, users, rescue)
- Responsive layout, accessible forms, no animations or gradients

## Project structure

```
ILovePets/
  docs/FRONTEND_PLAN.md
  client/
    src/
      app/          AppProviders, AppRouter
      config/       constants, routes, navigation
      context/      Auth, UserLocation, Pets, Reports, Requests, Favorites, Notifications, Toast
      hooks/        usePersistedState, useClickOutside, useDocumentTitle
      utils/        formatting, geo, contact links, validators, image resize
      data/         mock seed data
      components/   ui, layout, common, pets, rescue, location, notifications
      pages/        public, auth, account, buyer, seller, admin
```

Imports use the `@/` alias (for example `@/components/ui`).

## Connecting the backend later
Backend Done

Pages only talk to the context hooks (`usePets`, `useReports`, `useAuth`, ...). Replace the mock storage
inside those providers with API calls and Firebase Auth; the pages should not need to change.
The mapping is in section 7 of `docs/FRONTEND_PLAN.md`.
