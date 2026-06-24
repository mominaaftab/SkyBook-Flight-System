<<<<<<< HEAD
# SkyBook — Flight Booking System

A flight booking web application with ASP.NET Core 8 backend + React frontend + SQLite database.

---

## What You Need to Install

### 1. .NET 8 SDK (for the backend)
Download from: https://dotnet.microsoft.com/download/dotnet/8.0
- Choose ".NET 8.0 SDK" for your OS (Windows/Mac/Linux)
- After installing, open a terminal and verify: `dotnet --version` (should show 8.x.x)

### 2. Node.js 18 or newer (for the frontend)
Download from: https://nodejs.org/
- Choose the "LTS" version
- After installing, verify: `node --version` and `npm --version`

---

## How to Run

### Step 1 — Start the Backend

Open a terminal and navigate to the Backend folder:

```
cd SkyBook/Backend/ApiServer
dotnet run
```

The backend will:
- Start on http://localhost:5000
- Automatically create the database (skybook.db) in the Database folder
- Create demo accounts and sample flights

Leave this terminal open.

### Step 2 — Start the Frontend

Open a **new** terminal and navigate to the Frontend folder:

```
cd SkyBook/Frontend
npm install
npm run dev
```

The frontend will start at http://localhost:5173

Open http://localhost:5173 in your browser.

---

## Demo Credentials

| Role  | Email                     | Password |
|-------|---------------------------|----------|
| Admin | adminpanel@skybook.com    | admin123 |
| User  | user@skybook.com          | user123  |

You can also register new accounts from the Sign Up page.

---

## Project Structure

```
SkyBook/
├── Backend/
│   └── ApiServer/          ← ASP.NET Core 8 API
│       ├── Controllers/    ← Auth, Flights, Bookings, Admin endpoints
│       ├── Data/           ← EF Core DbContext + seeder
│       ├── Migrations/     ← Database migrations (auto-applied on start)
│       ├── Models/         ← DTOs
│       └── Program.cs      ← App entry point
├── Frontend/               ← React + Vite + TypeScript
│   ├── src/
│   │   ├── api-client/     ← API hooks (auto-generated)
│   │   ├── components/     ← UI components
│   │   ├── hooks/          ← Auth hook
│   │   └── pages/          ← All pages (landing, login, signup, user/*, admin/*)
│   └── package.json
└── Database/
    └── skybook.db          ← Created automatically on first backend run
```

---

## Bug Fixes Made

The following issues were found and fixed:

1. **Login & Registration broken** — `UseHttpsRedirection()` was redirecting all
   POST requests (login/signup) from HTTP to HTTPS, causing the request body to
   be lost. Removed this middleware (use a reverse-proxy for HTTPS in production).

2. **CORS blocking requests** — The backend only accepted specific hardcoded ports.
   Fixed to accept any localhost origin so the frontend always connects regardless
   of which port Vite uses.

3. **Database path wrong** — The relative path `../../Database/skybook.db` failed
   when running from directories other than the project root. Fixed to use the
   application's content root path so it always resolves correctly.

4. **Replit-specific packages** — The frontend used Replit-specific Vite plugins
   (`@replit/vite-plugin-*`) that aren't available outside Replit. Removed them.

---

## API Endpoints

| Method | Endpoint                    | Description              |
|--------|-----------------------------|--------------------------|
| POST   | /api/auth/signup            | Register new user        |
| POST   | /api/auth/login             | Login                    |
| GET    | /api/auth/me                | Get current user         |
| POST   | /api/auth/logout            | Logout                   |
| GET    | /api/flights                | List available flights   |
| POST   | /api/flights                | Add flight (admin)       |
| PUT    | /api/flights/:id            | Update flight (admin)    |
| DELETE | /api/flights/:id            | Delete flight (admin)    |
| GET    | /api/bookings               | List bookings            |
| POST   | /api/bookings               | Create booking           |
| PATCH  | /api/bookings/:id/status    | Update booking (admin)   |
| GET    | /api/admin/stats            | Admin dashboard stats    |
| GET    | /api/admin/users            | List all users (admin)   |

Swagger UI is available at: http://localhost:5000/swagger (while backend is running)
=======
# SkyBook-Flight-System
The proposed web-based flight reservation system named “SkyBook Flight System” is designed to simplify and streamline the process of booking and managing airline flights. The application allows users to create accounts, securely log in, browse available flights, and reserve their desired flights through an intuitive interface. 
>>>>>>> ad92baf6346ee78425f9244520b6211cb700cee6
