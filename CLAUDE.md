# CLAUDE.md — Nashi Gold Jewellery Sales Management App

## Project Overview

Mobile-first Progressive Web App (PWA) for salesperson self-service at Nashi Gold
Jewellery. Salesperson-facing only — there is no admin panel in this codebase.

**Core capabilities:**
- Employee login with single-device session enforcement
- GPS-gated shift check-in / check-out
- Personal sales target tracking
- Management notices/announcements feed
- Profile view and limited self-edit

---

## Tech Stack

- **Frontend:** Vite + (React assumed) PWA
- **UI Components:** shadcn/ui (Radix UI primitives + Tailwind CSS)
- **Backend/DB:** Google Firestore (no Firebase Auth SDK — auth is manual)
- **Environment:** Variables injected via `import.meta.env` (Vite)

---

## Environment Variables

Defined in `.env` (not committed to version control):

```
VITE_FIREBASE_API_KEY
VITE_FIREBASE_AUTH_DOMAIN
VITE_FIREBASE_PROJECT_ID
VITE_FIREBASE_STORAGE_BUCKET
VITE_FIREBASE_MESSAGING_SENDER_ID
VITE_FIREBASE_APP_ID
VITE_FIREBASE_MEASUREMENT_ID
```

---

## Firestore Schema

### `nashigold-employee-data`
One document per employee.

| Field | Type | Notes |
|---|---|---|
| `id` | `string \| number` | Login credential; both types queried for legacy compat |
| `name` | string | Full name |
| `email` | string | |
| `contact` | `string \| number` | Phone number |
| `branch` | string | Branch code e.g. `H1`, `M3`, `D5` |
| `job_title` | string | Displayed in profile |
| `password` | string | ⚠️ Stored in plaintext — known security gap |
| `monthly_target` | number | |
| `target_achieved` | number | Sales achieved this month |
| `target_unit` | string | e.g. `SAR` |

### `attendance`
One document per shift. Document ID pattern: `{employeeId}_{YYYY-MM-DD}_{timestamp}`.

| Field | Type | Notes |
|---|---|---|
| `employeeId` | string | References employee `id` |
| `date` | string | Human-readable e.g. `"05 May 2026"` |
| `dateISO` | string | `"YYYY-MM-DD"` — used for queries/ordering |
| `checkIn` | string | e.g. `"09:15 AM"` |
| `checkOut` | string | e.g. `"06:30 PM"`, or `""` if shift is open |
| `status` | string | `"In progress"` \| `"Present"` \| `"Off"` \| `"Absent"` |

### `nashigold-announcements`
One document per notice, auto-generated ID.

| Field | Type | Notes |
|---|---|---|
| `heading` | string | Notice title |
| `date` | string | Display date |
| `content` | string | Full body text |

### `user_session_data`
One document per employee. Document ID = `employeeId`.

| Field | Type | Notes |
|---|---|---|
| `employee_id` | string | |
| `active_device_session` | string | UUID of the active session |
| `updated_at` | Timestamp | Firestore server timestamp |

---

## Authentication Logic

- **No Firebase Auth SDK.** Login queries Firestore and compares passwords in plaintext.
- **Single-device enforcement:**
  - On login, compare device session UUID with `active_device_session` in Firestore.
  - Match → allow login.
  - Mismatch or missing server session → block login.
  - No session exists → create a new one.
  - On logout → remove session from Firestore and local storage.

> ⚠️ **Security gap:** Plaintext passwords in Firestore. Do not expose the DB or
> introduce any logging that surfaces password fields.

---

## Attendance State Machine

```
not-started → checked-in → checked-out → not-started
```

- `getTodayAttendance()` is called on mount to restore state from Firestore (handles
  mid-shift page reloads).
- After check-out, a **2-second delay** displays "Checked out" before resetting to
  `not-started` (allows multiple shifts per day).

### Geofence — Check-in Only

Check-out has **no** geofence. Check-in is blocked if:
1. The employee's `branch` code is not in `BRANCH_LOCATIONS`, or
2. Device GPS places the employee **> 150 m** from the branch coordinates.

GPS errors (permission denied, timeout) surface a descriptive alert.

**Branch coordinates (`BRANCH_LOCATIONS`):**

| Code(s) | Latitude | Longitude |
|---|---|---|
| H1–H6 | 25.373232 | 49.588916 |
| M1, M2 | 25.411866 | 49.588700 |
| M3 | 25.396805 | 49.575724 |
| M4 | 25.388439 | 49.546450 |
| D1, D2 | 26.442575 | 50.068932 |
| D3 | 26.277510 | 50.190231 |
| D5 | 27.134621 | 49.566679 |

Distance calculation uses the **Haversine formula**.

---

## Feature Notes

### Sales Targets
- Read-only for employees; targets are set by admins directly in Firestore.
- Derived field: `remaining = monthly_target - target_achieved`.
- Progress bar capped at 100%.
- Currency unit sourced from `target_unit` (default: `SAR`).

### Notices
- Ordered by `date` descending.
- Home screen: preview of latest notice (heading + date only).
- Notices screen: full heading, date, and content for all notices.
- No pagination — all notices loaded in a single query.

### Profile
- **Read-only fields:** Name, Employee ID, Branch, Role.
- **Editable fields:** Contact, Email, Password.

---

## Known Issues / Security Gaps

| # | Issue | Location |
|---|---|---|
| 1 | Plaintext passwords stored and compared in Firestore | `nashigold-employee-data` → `password` field; login logic |
| 2 | No Firebase Auth SDK — no token-based auth | Auth module |
| 3 | Client-side geofence can be bypassed with spoofed GPS | Attendance check-in |
