# Architectural Decisions

## Admin Portal & Registration (`/register/admin`)
- **Deviation from initial spec:** `project_details.md` Section 3 originally specified creating admins solely via `server/scripts/makeAdmin.js`. Per project owner request, a hidden admin portal was added at `/register/admin` supporting both admin registration and admin login.
- **Security controls:**
  - Public `/register` and `/api/auth/sync` remain restricted to `buyer` and `seller` roles only.
  - Admin registration (`POST /api/auth/admin/register`) requires both a verified Firebase ID token and a constant-time match against `ADMIN_SETUP_SECRET` in `server/.env`. If `ADMIN_SETUP_SECRET` is unset, the endpoint returns `503`.
  - Admin accounts can only sign in via `/register/admin` (`portal: 'admin'`); `/login` (`portal: 'public'`) rejects admin accounts, and `/register/admin` rejects non-admin accounts.
  - `/register/admin` is intentionally omitted from all public navigation menus and footers.

## Buyer–Seller Text-Only Chat (`/messages`)
- **Deviation from initial spec:** `project_details.md` Section 1 initially listed in-app messaging as a non-goal. Per project owner request, an in-app MongoDB-backed text-only chat system was added between buyers and sellers.
- **Rules & architecture:**
  - Models: `Conversation` (unique per `{ petId, buyerId, sellerId }`) and `ChatMessage` (text-only, max 1000 characters, no image/file fields).
  - API routes under `/api/messages` (separate from AI chatbot `/api/chat`) enforce `buyer`/`seller` participation and strict Zod validation rejecting any non-text fields or `data:image/` strings.
  - Sending a message triggers `notifyUser({ type: 'newMessage', ... })` so recipients receive both an in-app notification (bell + `/account/notifications`) and an FCM push notification when configured.

## User / Listing / Chat Abuse Reporting (`/admin/user-reports`)
- Added `UserReport` model (`reporterId`, `reportedUserId`, `context: listing | chat | other`, optional `petId`/`conversationId`, `reason`, `description`, `evidencePhotos`, `status`).
- Proof screenshots upload to Cloudinary (`ilovepets/reports`) via `/api/uploads/signature`.
- Submitting a report notifies all active `admin` accounts (`type: 'userReport'`, linking to `/admin/user-reports`) so admins can inspect proof screenshots, update status, and suspend offending users.
