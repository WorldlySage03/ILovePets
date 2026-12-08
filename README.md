# ILovePets

A full-stack pet adoption, direct buy/sell marketplace, and street-animal rescue platform for Bangladesh.

Built with **React 18 + Vite + Tailwind CSS** on the frontend and **Node.js + Express + MongoDB (Mongoose) + Firebase Admin** on the backend, enhanced with **Cloudinary** media uploads, **Geoapify + Leaflet** interactive maps, and **Google Gemini API** automated listing moderation.

- **Live App:** https://i-love-pets.vercel.app
- **API Health Check:** https://ilovepets-api.vercel.app/health

---

## Table of Contents

1. [Core Features](#core-features)
2. [Tech Stack & Tools Used](#tech-stack--tools-used)
3. [Project Code Structure](#project-code-structure)
4. [Frontend Routes](#frontend-routes)
5. [Backend REST API Endpoints](#backend-rest-api-endpoints)
6. [MongoDB Data Models](#mongodb-data-models)
7. [Environment Configuration](#environment-configuration)
8. [Running Locally](#running-locally)
9. [Deploying to Vercel](#deploying-to-vercel)

---

## Core Features

### 1. Authentication, Verification & Role Access
- **Email & Password Registration / Login** backed by Firebase Authentication and synced to MongoDB (`/api/auth/sync`).
- **Automatic Email Verification Link:** Email/password signups receive a Firebase verification link (`sendEmailVerification`) and are held at the verification screen until confirmed. The frontend automatically detects verification every 3 seconds and on tab focus/visibility change, refreshing the token and signing the user in without extra manual steps.
- **Continue with Google:** One-click Google OAuth (`GoogleAuthProvider` + `signInWithPopup`) on both Login and Registration pages:
  - Returning users sign directly into their saved role (`buyer` or `seller`).
  - First-time Google users on the Login page are prompted to choose **Adopter / Buyer** or **Seller / Shelter** before their account is created.
  - Users signing up via the Register page pick their role beforehand.
- **Password Reset & Role Guards:** Firebase password reset (`/forgot-password`), suspension support (`isActive`), and a hidden Admin portal (`/register/admin`) protected by a server-side `ADMIN_SETUP_SECRET`.

### 2. Pet Adoption & Buy/Sell Marketplace
- Unified `Pet` model supporting free **Adoption** (`listingType: 'adoption'`) and direct **Sale** (`listingType: 'sale'` with price in BDT `৳`).
- Multi-criteria search & filtering (keyword text index, species, city, listing type, price range, vaccinated filter) plus sorting (`newest`, `priceAsc`, `priceDesc`, `nearest` using `2dsphere` geospatial distance).
- Toggleable **Grid** and **Interactive Geoapify Map** views on Browse Pets.
- **Favorites** bookmarking and **Adoption / Purchase Requests** (`Application`) with seller approval/rejection, WhatsApp/phone contact shortcuts, and pet availability toggles (`available`, `reserved`, `adopted`, `sold`).

### 3. Automated AI + Rule-Based Listing Moderation
- Every non-admin **sale** and **adoption** listing (create and edit) runs through a two-layer moderation pipeline (`server/src/services/petModeration.service.js`):
  1. **Deterministic Rule Checks:** Checks for missing photos, unrealistic sale prices (`< 100` or `> 5,000,000` BDT), short descriptions (`< 20` chars), scam/advance-payment phrases and URL shorteners, sellers with open abuse reports (`UserReport`), and duplicate photos already uploaded by other accounts.
  2. **Google Gemini Free Tier Multimodal Review:** Resizes up to 2 Cloudinary photos (`c_limit,w_512,q_auto`) and sends listing text + images to Gemini (`gemini-3.5-flash-lite` with automatic fallback across `gemini-flash-lite-latest` and `gemini-3.5-flash`).
- **Fail-Safe Auto-Approval:** High-confidence clean listings (`confidence >= 0.85` with zero flags) go live automatically (`isApprovedByAdmin: true`). Any flagged, low-confidence, or unavailable check safely holds the listing in the manual Admin queue (`isApprovedByAdmin: false`), records the `aiReview` reason/flags, and notifies active admins.

### 4. Street-Animal Rescue Board & Rescuer Proof Workflow
- **Stray Reporting:** Report injured/abandoned animals with species (`dog`, `cat`, `bird`, `other`), urgency (`low`, `medium`, `high`, `critical`), description, Cloudinary photo, and an interactive **Geoapify + Leaflet** map pin (`LocationPicker`).
- **Nearby Rescue Alerts:** Users who save their location receive notifications for open stray reports within their alert radius (default `3 km`, `notificationRadiusKm` `1–50 km`).
- **Interactive Rescue Board:** Public `List` and `Map` views with urgency color-coded markers, distance-from-user calculation, progress stepper (`pending -> in-progress -> rescued`), and status timeline.
- **Rescuer Status Change Requests with Proof:** Any logged-in user who helps rescue a reported stray can submit a status change request (`Rescued` or `Rescue in progress`) with rescue details and `1–4` proof photos from `RescueDetailsPage`. Admins inspect the proof photos and approve (automatically updating the stray status and public timeline) or reject with notes.

### 5. Buyer–Seller Text Chat & Notifications
- **MongoDB Text-Only Messaging:** Buyers and sellers can message each other directly on pet listings or requests (`Conversation` and `ChatMessage` models, strictly text-only up to `1000` characters, image/file attachments disabled).
- **Unread Counts & In-App Notifications:** Polling with tab-visibility checks (`30s` interval), navbar notification bell (`Notification` records for rescue alerts, request updates, listing reviews, new messages, and user reports), plus optional Firebase Cloud Messaging (FCM) push tokens.

### 6. Trust & Safety Reporting + Admin Portal
- **Seller / Buyer & Chat Abuse Reports:** Users can report suspicious listings, scam attempts, harassment, or chat abuse via `ReportUserModal` with up to `4` screenshot proof images (`UserReport` model).
- **Admin Dashboard (`/admin/*`):**
  - Overview stats (`AdminOverviewPage`).
  - **Full Post Inspection Modal** (`AdminListingsPage`) showing all photos with zoom preview, AI verification summary/flags, medical tags, full description, seller contact/account status, and one-click Approve/Restore/Hide/Delete.
  - **User Management** (`AdminUsersPage`) for changing roles and suspending/reactivating accounts.
  - **Rescue & Proof Moderation** (`AdminRescuePage`) with pending proof-request filtering, proof image zoom preview, and approve/reject actions.
  - **Abuse Report Review** (`AdminUserReportsPage`) with screenshot inspection and account suspension controls.

### 7. Responsive UI & Loading States
- Responsive layouts, collapsible mobile navigation, responsive tables, and modals across phone, tablet, and desktop viewports.
- Reusable loading primitives (`PageLoader`, `InlineStatus`, `Spinner`, `CardSkeletonGrid`, `TableSkeleton`, `ListSkeleton`, and `Button` `loading` spinners) replacing blank wait states across auth, uploads, public feeds, chat, and admin actions.

---

## Tech Stack & Tools Used

| Layer | Technologies & Libraries |
| --- | --- |
| **Frontend Core** | React `18.3.1`, Vite `5.4.11`, React Router DOM `6.28.0` |
| **Styling & Icons** | Tailwind CSS `3.4.17`, PostCSS, Autoprefixer, `lucide-react` `1.64.0` |
| **Maps & Geocoding** | Geoapify Maps & Geocoding REST API, Leaflet (CDN), OpenStreetMap Nominatim (fallback) |
| **Media Storage** | Cloudinary (client-side resize + direct signed uploads) |
| **Backend Runtime** | Node.js (ES Modules), Express `4.21.1` |
| **Database & ODM** | MongoDB Atlas, Mongoose `8.8.0` (`2dsphere` geo & text indexes) |
| **Auth & Push** | Firebase Authentication (`firebase` `13.4.0`), `firebase-admin` `12.6.0` |
| **AI Moderation / Assistant** | Google Gemini API Free Tier (`generativelanguage.googleapis.com`) |
| **Security & Validation** | Zod `3.23.8`, `helmet` `8.0.0`, `cors` `2.8.5`, `express-mongo-sanitize` `2.2.0`, `express-rate-limit` `7.4.0`, `bcryptjs` |
| **Dev & Utilities** | `dotenv` `16.4.5`, `nodemon` `3.1.7`, `mongodb-memory-server` `10.1.0` |

---

## Project Code Structure

```text
ILovePets/
├── README.md
├── SETUP.md
├── LICENSE
├── .gitignore
├── docs/
│   └── DECISIONS.md
├── client/
│   ├── index.html                        # Entry HTML & /favicon.png
│   ├── package.json
│   ├── vercel.json                       # SPA catch-all rewrite to /index.html
│   ├── tailwind.config.js
│   ├── vite.config.js                    # @/ path alias & Vite setup
│   ├── public/
│   │   ├── favicon.png                   # Browser tab icon
│   │   ├── favicon.svg
│   │   └── logo.png
│   └── src/
│       ├── main.jsx                      # React root mount
│       ├── App.jsx
│       ├── index.css                     # Tailwind layers & Leaflet CSS fixes
│       ├── assets/
│       │   └── logo.png                  # Website wordmark logo
│       ├── app/
│       │   ├── AppProviders.jsx          # Context provider composition tree
│       │   └── AppRouter.jsx             # Route table + role guards
│       ├── config/
│       │   ├── constants.js              # Roles, statuses, species, limits
│       │   ├── navigation.js             # Navbar & dashboard sidebar links
│       │   └── routes.js                 # Typed route builders & roleHome()
│       ├── context/
│       │   ├── AuthContext.jsx           # Firebase + Mongo sync, Google auth, verification
│       │   ├── FavoritesContext.jsx      # Saved pets state
│       │   ├── MessagesContext.jsx       # MongoDB chat threads & unread polling
│       │   ├── NotificationContext.jsx   # In-app alerts & FCM integration
│       │   ├── PetsContext.jsx           # Public/seller/admin pet feeds & moderation
│       │   ├── ReportsContext.jsx        # Stray reports & rescue proof requests
│       │   ├── RequestsContext.jsx       # Adoption & purchase applications
│       │   ├── ToastContext.jsx          # Global toast notifications
│       │   └── UserLocationContext.jsx   # Saved user coordinates & location sync
│       ├── data/                         # Bangladesh cities/areas & fallback data
│       ├── hooks/
│       │   ├── useClickOutside.js
│       │   ├── useDocumentTitle.js
│       │   └── usePersistedState.js
│       ├── services/
│       │   ├── api.js                    # Authenticated fetch wrapper (Firebase token)
│       │   ├── firebase.js               # Firebase client SDK & GoogleAuthProvider
│       │   ├── geoapify.js               # Geoapify geocoding, reverse lookup, Leaflet loader
│       │   └── storage.js                # Signed Cloudinary image uploads
│       ├── utils/
│       │   ├── cn.js
│       │   ├── contact.js                # WhatsApp, tel, Google Maps link helpers
│       │   ├── format.js                 # BDT currency, age, dates, initials
│       │   ├── geo.js                    # GeoJSON conversion & Haversine distance
│       │   ├── image.js                  # Client-side image resizing before upload
│       │   ├── location.js               # Browser GPS + Geoapify/Nominatim fallback
│       │   ├── storage.js
│       │   └── validators.js             # Email & Bangladeshi mobile validators
│       ├── components/
│       │   ├── common/                   # EmailVerificationPending, GoogleAuthButton, Logo,
│       │   │                             # ProtectedRoute, ReportUserModal, ScrollToTop
│       │   ├── layout/                   # AuthLayout, DashboardLayout, DashboardSidebar,
│       │   │                             # DashboardTopbar, Footer, Navbar, PublicLayout, UserMenu
│       │   ├── location/                 # LocationChip, LocationEditor, LocationPicker
│       │   ├── maps/                     # GeoapifyMap (Leaflet tiles + markers)
│       │   ├── notifications/            # AlertItem, NotificationBell
│       │   ├── pets/                     # PetCard, PetFilters, PetImage, RequestPetModal, badges
│       │   ├── rescue/                   # ReportCard, StatusStepper, StatusTimeline, badges
│       │   └── ui/                       # Button, Card, Input, Loading, Modal, Select, Table,
│       │                                 # ConfirmDialog, EmptyState, StatCard, Toaster, etc.
│       └── pages/
│           ├── public/                   # HomePage, BrowsePetsPage, PetDetailsPage,
│           │                             # RescueBoardPage, RescueDetailsPage, ReportStrayPage, NotFoundPage
│           ├── auth/                     # LoginPage, RegisterPage, AdminAuthPage, ForgotPasswordPage
│           ├── account/                  # ProfilePage, MessagesPage, NotificationsPage, MyReportsPage
│           ├── buyer/                    # BuyerOverviewPage, FavoritesPage, MyRequestsPage
│           ├── seller/                   # SellerOverviewPage, SellerListingsPage, ListingFormPage, SellerRequestsPage
│           └── admin/                    # AdminOverviewPage, AdminListingsPage, AdminUsersPage,
│                                         # AdminRescuePage, AdminUserReportsPage
└── server/
    ├── package.json
    ├── vercel.json                       # Vercel serverless routing config
    ├── .env.example
    ├── api/
    │   └── index.js                      # Vercel serverless entry point
    ├── scripts/
    │   ├── makeAdmin.js                  # CLI script to promote/create admin
    │   └── seed.js                       # Sample dataset seeder
    └── src/
        ├── server.js                     # Entry point: env check, DB connect, HTTP listen
        ├── app.js                        # Express app, Helmet, CORS, sanitization, rate limiters, routes
        ├── config/
        │   ├── db.js                     # Mongoose connection
        │   ├── env.js                    # Typed environment configuration
        │   └── firebaseAdmin.js          # Firebase Admin initialization
        ├── middleware/
        │   ├── errorHandler.js
        │   ├── rateLimiters.js           # generalLimiter, authLimiter, chatLimiter, strayReportLimiter
        │   ├── requireRole.js            # Role-based access control guard
        │   ├── validate.js               # Zod request validation middleware
        │   └── verifyToken.js            # verifyToken, optionalAuth, loadMongoUser, requireActiveUser
        ├── models/                       # User, Pet, Favorite, Application, StrayReport,
        │                                 # Notification, Conversation, ChatMessage, UserReport
        ├── routes/                       # auth, users, pets, favorites, applications, stray-reports,
        │                                 # notifications, chat, admin, uploads, messages, user-reports
        ├── controllers/                  # Route handlers matching each domain
        ├── services/
        │   ├── chat.service.js           # Gemini assistant proxy
        │   ├── notification.service.js   # In-app Notification + nearby 3km + FCM push helpers
        │   ├── pet.service.js            # MongoDB feed aggregation & geo-near pipeline
        │   └── petModeration.service.js  # Rules + Google Gemini Vision pet listing moderation
        ├── utils/
        │   └── geo.js
        └── validators/                   # Zod schemas for auth, pets, applications, messages,
                                          # stray-reports, user-reports, common
```

---

## Frontend Routes

| Access | Path | Page |
| --- | --- | --- |
| Public | `/` | `HomePage` |
| Public | `/pets`, `/pets/:id` | `BrowsePetsPage`, `PetDetailsPage` |
| Public | `/rescue`, `/rescue/:id` | `RescueBoardPage`, `RescueDetailsPage` |
| Public | `/report-stray` | `ReportStrayPage` |
| Guest Only | `/login`, `/register`, `/forgot-password`, `/register/admin` | `LoginPage`, `RegisterPage`, `ForgotPasswordPage`, `AdminAuthPage` |
| Authenticated | `/account/profile`, `/account/notifications`, `/account/reports` | `ProfilePage`, `NotificationsPage`, `MyReportsPage` |
| Buyer / Seller | `/messages`, `/messages/:id` | `MessagesPage` |
| Buyer | `/buyer`, `/buyer/favorites`, `/buyer/requests` | `BuyerOverviewPage`, `FavoritesPage`, `MyRequestsPage` |
| Seller | `/seller`, `/seller/listings`, `/seller/listings/new`, `/seller/listings/:id/edit`, `/seller/requests` | `SellerOverviewPage`, `SellerListingsPage`, `ListingFormPage`, `SellerRequestsPage` |
| Admin | `/admin`, `/admin/listings`, `/admin/users`, `/admin/rescue`, `/admin/user-reports` | `AdminOverviewPage`, `AdminListingsPage`, `AdminUsersPage`, `AdminRescuePage`, `AdminUserReportsPage` |

---

## Backend REST API Endpoints

All endpoints are served under `/api` (plus `GET /` and `GET /health`).

- **Auth (`/api/auth`):** `GET /test`, `POST /sync`, `POST /admin/register`
- **Users (`/api/users`):** `GET /me`, `PATCH /me`, `DELETE /me/fcm-token`
- **Pets (`/api/pets`):** `GET /`, `GET /mine`, `GET /:id`, `POST /`, `PATCH /:id`, `PATCH /:id/status`, `DELETE /:id`
- **Favorites (`/api/favorites`):** `GET /`, `GET /ids`, `POST /:petId/toggle`
- **Applications / Requests (`/api/applications`):** `POST /`, `GET /mine`, `GET /received`, `PATCH /:id`
- **Stray Reports (`/api/stray-reports`):** `GET /`, `GET /mine`, `GET /:id`, `POST /`, `PATCH /:id/status`, `POST /:id/status-requests`, `PATCH /:id/status-requests/:requestId` (admin)
- **Messages (`/api/messages`):** `GET /unread-count`, `GET /conversations`, `POST /conversations`, `GET /conversations/:id`, `POST /conversations/:id`
- **Notifications (`/api/notifications`):** `POST /token`, `GET /`, `PATCH /read-all`, `PATCH /:id/read`
- **User Reports (`/api/user-reports`):** `POST /`, `GET /mine`
- **Uploads (`/api/uploads`):** `POST /signature`
- **AI Assistant (`/api/chat`):** `POST /`
- **Admin (`/api/admin`):** `GET /stats`, `GET /pets`, `PATCH /pets/:id/approve`, `PATCH /pets/:id/hide`, `DELETE /pets/:id`, `GET /users`, `PATCH /users/:id/role`, `PATCH /users/:id/active`, `GET /stray-reports`, `GET /user-reports`, `PATCH /user-reports/:id`

---

## MongoDB Data Models

| Model | Purpose |
| --- | --- |
| `User` | Firebase UID, role (`buyer \| seller \| admin`), profile details, `emailVerified`, `2dsphere` `location`, notification radius/prefs, FCM tokens, `isActive` |
| `Pet` | Adoption/sale listings, price, photos, medical tags, `2dsphere` `location`, `status`, `isApprovedByAdmin`, `isHidden`, and `aiReview` moderation audit metadata |
| `Favorite` | User-to-pet saved bookmark pairs |
| `Application` | Buyer adoption/purchase requests (`pending`, `approved`, `rejected`) |
| `StrayReport` | Stray animal location (`2dsphere`), urgency, photos, `status`, `statusHistory`, and user-submitted `statusRequests` with proof images |
| `Conversation` | Buyer–seller chat thread scoped to participants and optional pet listing, with per-user unread counters |
| `ChatMessage` | Text-only messages belonging to a `Conversation` |
| `Notification` | Persistent notification bell entries (`nearbyRescue`, `reportStatus`, `newRequest`, `requestUpdate`, `listingUpdate`, `favoriteUpdate`, `newMessage`, `userReport`) |
| `UserReport` | Abuse/scam reports (`listing`, `chat`, `other`) with Cloudinary evidence screenshots and admin review status |

---

## Environment Configuration

### Backend (`server/.env`)

Copy `server/.env.example` to `server/.env` and fill in your credentials:

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=<your_mongodb_atlas_connection_string>
CLIENT_ORIGIN=http://localhost:5173

# Firebase Admin SDK service account
FIREBASE_PROJECT_ID=<your_firebase_project_id>
FIREBASE_CLIENT_EMAIL=<your_firebase_client_email>
FIREBASE_PRIVATE_KEY="<your_private_key_with_escaped_newlines>"

# Cloudinary image uploads
CLOUDINARY_CLOUD_NAME=<your_cloudinary_cloud_name>
CLOUDINARY_API_KEY=<your_cloudinary_api_key>
CLOUDINARY_API_SECRET=<your_cloudinary_api_secret>

# Hidden Admin Registration (/register/admin)
ADMIN_SETUP_SECRET=<your_admin_setup_secret>

# Google Gemini Free Tier (listing moderation & assistant)
AI_PROVIDER=gemini
GEMINI_API_KEY=<your_google_ai_studio_api_key>
GEMINI_MODEL=gemini-3.5-flash-lite

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=500
CHAT_RATE_LIMIT_MAX=20
```

### Frontend (`client/.env`)

Copy `client/.env.example` to `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
VITE_FIREBASE_API_KEY=<your_firebase_web_api_key>
VITE_FIREBASE_AUTH_DOMAIN=<your_project>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<your_firebase_project_id>
VITE_FIREBASE_STORAGE_BUCKET=<your_project>.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=<your_sender_id>
VITE_FIREBASE_APP_ID=<your_app_id>
VITE_FIREBASE_VAPID_KEY=<optional_web_push_vapid_key>
VITE_GEOAPIFY_API_KEY=<your_geoapify_api_key>
```

---

## Running Locally

### 1. Start the Backend (`server/`)

```bash
cd server
npm install
npm run dev        # Starts Express server with nodemon on http://localhost:5000
```

Optional utility scripts in `server/`:

```bash
npm run seed       # Seed sample data
npm run make:admin # Promote or create an admin user
```

### 2. Start the Frontend (`client/`)

```bash
cd client
npm install
npm run dev        # Starts Vite dev server on http://localhost:5173
```

Production build check:

```bash
cd client
npm run build      # Builds optimized bundle to client/dist/
```

---

## Deploying to Vercel

This repository is structured to deploy as **two separate Vercel projects** from the same GitHub repository:

### 1. Backend (`server/`)
1. Import the repository in Vercel and set **Root Directory** to `server`.
2. Set **Application Preset** to **Other** (matches `server/vercel.json`).
3. Add all variables from `server/.env.example` in Vercel **Environment Variables**, with:
   - `NODE_ENV=production`
   - `CLIENT_ORIGIN=https://<your-frontend-domain>.vercel.app` (supports comma-separated origins)
   - A private `ADMIN_SETUP_SECRET` for `/register/admin`
4. Deploy and verify `GET /health`.

### 2. Frontend (`client/`)
1. Import the same repository as a second Vercel project and set **Root Directory** to `client` (**Framework Preset:** `Vite`).
2. Add all variables from `client/.env.example`, setting `VITE_API_URL=https://<your-backend-domain>.vercel.app/api`.
3. Deploy (and update `CLIENT_ORIGIN` + redeploy the backend if the frontend URL changed).

### 3. External Service Settings
- **Firebase Authentication → Settings → Authorized domains:** Add your frontend `.vercel.app` domain so Google Sign-In, email verification, and password reset work in production.
- **MongoDB Atlas → Network Access:** Allow `0.0.0.0/0` so Vercel serverless functions can connect.
