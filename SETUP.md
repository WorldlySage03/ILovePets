# ILovePets — Backend + Firebase Setup Guide

This document walks you through connecting the frontend to MongoDB Atlas and Firebase Authentication, based on the credentials you provided.

## 1. Server environment variables

Create `D:\se_project\ILovePets\server\.env` (copy from `.env.example`):

```
PORT=5000
NODE_ENV=development

# MongoDB Atlas — replace <db_password> with your actual password
MONGODB_URI=mongodb+srv://c241038_db_user:<db_password>@cluster0.0tdaegv.mongodb.net/ilovepets?retryWrites=true&w=majority

# Client origin (frontend Vite dev server)
CLIENT_ORIGIN=http://localhost:5173

# Firebase Admin SDK — get these from Firebase Console > Project settings > Service accounts
FIREBASE_PROJECT_ID=seilovepets
FIREBASE_CLIENT_EMAIL=...@seilovepets.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----"

# AI (chatbot) — optional for now
AI_PROVIDER=gemini
GEMINI_API_KEY=

# Rate limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX=100
CHAT_RATE_LIMIT_MAX=20
```

### Getting the Firebase Admin private key

1. Go to [Firebase Console](https://console.firebase.google.com) → your project `seilovepets`
2. **Project settings** (gear icon) → **Service accounts**
3. Click **Generate new private key** → download the JSON file
4. Copy `client_email` and `private_key` into `.env`
5. The `private_key` contains newlines — in `.env` you can write it as a single quoted string with `\n` (the code already converts `\n` to real newlines)

## 2. Firebase Authentication setup (client)

The client `.env.example` already contains your Firebase config:

```
VITE_FIREBASE_API_KEY=AIzaSyC7_-okEZ5Q-tXp-mtGqzJoFl1FfKP1im8
VITE_FIREBASE_AUTH_DOMAIN=seilovepets.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seilovepets
VITE_FIREBASE_STORAGE_BUCKET=seilovepets.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=948822796072
VITE_FIREBASE_APP_ID=1:948822796072:web:6c48a0429842ccd370d21d
```

### Enable Email/Password auth

1. Firebase Console → **Build** → **Authentication** → **Sign-in method**
2. Enable **Email/Password**
3. (Optional) Enable **Google** if you want Google sign-in

### Enable email verification (required by spec)

In the same Authentication settings, consider enabling email verification so users must verify before creating listings/reports. The backend has `requireEmailVerified` middleware ready to use on protected write routes.

## 3. Install dependencies

### Backend
```bash
cd "D:\se_project\ILovePets\server"
npm install
```

### Frontend
```bash
cd "D:\se_project\ILovePets\client"
npm install   # already done — includes firebase SDK
```

## 4. Seed the database

```bash
cd "D:\se_project\ILovePets\server"
npm run seed
```

This creates:
- 3 users: buyer@ilovepets.bd, seller@ilovepets.bd, admin@ilovepets.bd
- 10+ pets across Chattogram, Dhaka, Sylhet, Khulna, Rajshahi
- 5 stray reports

> **Important:** The seed script creates MongoDB records with placeholder `firebaseUid` values. You must still create real Firebase Auth accounts (via the client's Register page) for each email, then the `/auth/sync` endpoint will link them to the MongoDB records on first login.

## 5. Create an admin

After a user signs up via the client (e.g. `admin@ilovepets.bd`), make them an admin:

```bash
cd "D:\se_project\ILovePets\server"
# You need the Firebase Admin credentials in .env first
node scripts/makeAdmin.js admin@ilovepets.bd "ILovePets Admin"
```

This sets the Firebase custom claim `role=admin` and updates the MongoDB user record. Admins can **never** be self-selected from the UI — this script is the only path.

## 6. Run the project

### Terminal 1 — Backend
```bash
cd "D:\se_project\ILovePets\server"
npm run dev        # http://localhost:5000
```

### Terminal 2 — Frontend
```bash
cd "D:\se_project\ILovePets\client"
npm run dev        # http://localhost:5173
```

## 7. Demo accounts

Use the buttons on the login page, or sign up with these emails (any password that meets the policy):

| Role | Email |
|---|---|
| Adopter / Buyer | `buyer@ilovepets.bd` |
| Seller / Shelter | `seller@ilovepets.bd` |
| Admin | `admin@ilovepets.bd` |

The buyer's saved location is GEC Circle, Chattogram, so nearby rescue alerts will appear.

## 8. API endpoints (base path `/api`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/auth/sync` | No | Sync Firebase user to MongoDB |
| GET | `/users/me` | Yes | Current user profile |
| PATCH | `/users/me` | Yes | Update profile |
| DELETE | `/users/me/fcm-token` | Yes | Remove FCM token |
| GET | `/pets` | No | Public feed with filters |
| GET | `/pets/:id` | No | Pet detail |
| POST | `/pets` | Yes (seller) | Create listing |
| PATCH | `/pets/:id` | Yes (owner/admin) | Update listing |
| PATCH | `/pets/:id/status` | Yes (owner/admin) | Change status |
| DELETE | `/pets/:id` | Yes (owner/admin) | Delete listing |
| GET | `/pets/mine` | Yes (seller) | My listings |
| GET | `/favorites` | Yes | List favorites |
| GET | `/favorites/ids` | Yes | Favorite pet IDs |
| POST | `/favorites/:petId/toggle` | Yes | Toggle favorite |
| POST | `/applications` | Yes | Send adoption/purchase request |
| GET | `/applications/mine` | Yes | My requests |
| GET | `/applications/received` | Yes | Requests received |
| PATCH | `/applications/:id` | Yes (seller) | Approve/reject |
| GET | `/stray-reports` | No | Public report list |
| POST | `/stray-reports` | Yes | Create stray report |
| GET | `/stray-reports/:id` | No | Report detail |
| GET | `/stray-reports/mine` | Yes | My reports |
| PATCH | `/stray-reports/:id/status` | Yes (admin/assigned) | Update status |
| POST | `/notifications/token` | Yes | Register FCM token |
| GET | `/notifications` | Yes | Notification inbox |
| PATCH | `/notifications/:id/read` | Yes | Mark read |
| PATCH | `/notifications/read-all` | Yes | Mark all read |
| POST | `/chat` | Yes (rate-limited) | AI chatbot |
| GET | `/admin/stats` | Admin | Dashboard stats |
| GET | `/admin/pets` | Admin | All listings |
| PATCH | `/admin/pets/:id/approve` | Admin | Approve listing |
| PATCH | `/admin/pets/:id/hide` | Admin | Hide listing |
| DELETE | `/admin/pets/:id` | Admin | Delete listing |
| GET | `/admin/users` | Admin | All users |
| PATCH | `/admin/users/:id/role` | Admin | Change role |
| PATCH | `/admin/users/:id/active` | Admin | Suspend/reactivate |
| GET | `/admin/stray-reports` | Admin | All reports |

## 9. Cloudinary for image storage (planned)

The backend is structured so images upload from the client directly to storage. Currently the spec says **Firebase Storage** is the default, with Cloudinary as fallback.

To use Cloudinary instead:

1. Install: `npm install cloudinary multer-storage-cloudinary`
2. Add to `server/.env`:
   ```
   CLOUDINARY_CLOUD_NAME=...
   CLOUDINARY_API_KEY=...
   CLOUDINARY_API_SECRET=...
   ```
3. Create an upload route (e.g. `POST /api/upload`) that uses `cloudinary.uploader.upload_stream` and returns `{ url, storagePath }`.
4. The client's `ListingFormPage` and `ReportStrayPage` already collect images — point them at the upload route, then send the returned URLs to the pet/report API.

For now, images are passed as URLs (the client stores them as base64 data URLs or you can replace with Cloudinary URLs after upload).

## 10. What was connected

| Area | Before (mock) | After (real) |
|---|---|---|
| Users/auth | localStorage + any-password | Firebase Auth + MongoDB |
| Listings | localStorage seed data | MongoDB `pets` collection |
| Favorites | localStorage per user | MongoDB `favorites` collection |
| Applications | localStorage | MongoDB `applications` |
| Stray reports | localStorage | MongoDB `strayreports` |
| Notifications | derived locally | MongoDB `notifications` + FCM |
| Password policy | client-only check | shared + Firebase console enforcement |
| Role authority | client-trusted | MongoDB + Firebase custom claims |

## 11. Next steps (per your plan)

1. **Cloudinary image upload** — replace base64/local image handling with direct Cloudinary uploads from the client.
2. **Google Maps** — add `VITE_GOOGLE_MAPS_API_KEY` and the `@react-google-maps/api` LocationPicker/MapView.
3. **Push notifications (FCM)** — add `firebase-messaging-sw.js`, request permission after login, register tokens via `POST /notifications/token`.
4. **AI chatbot** — set `GEMINI_API_KEY` and the `/api/chat` proxy is already implemented.
5. **Password policy UI** — add the live checklist/strength meter (`client/src/utils/passwordPolicy.js`) per spec section 5.4.
