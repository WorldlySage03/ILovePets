# Architectural Decisions

## Admin Portal & Registration (`/register/admin`)
- **Deviation from initial spec:** `project_details.md` Section 3 originally specified creating admins solely via `server/scripts/makeAdmin.js`. Per project owner request, a hidden admin portal was added at `/register/admin` supporting both admin registration and admin login.
- **Security controls:**
  - Public `/register` and `/api/auth/sync` remain restricted to `buyer` and `seller` roles only.
  - Admin registration (`POST /api/auth/admin/register`) requires both a verified Firebase ID token and a constant-time match against `ADMIN_SETUP_SECRET` in `server/.env`. If `ADMIN_SETUP_SECRET` is unset, the endpoint returns `503`.
  - Admin accounts can only sign in via `/register/admin` (`portal: 'admin'`); `/login` (`portal: 'public'`) rejects admin accounts, and `/register/admin` rejects non-admin accounts.
  - `/register/admin` is intentionally omitted from all public navigation menus and footers.
