# FORGE — Personal Trainer Booking Platform

A premium personal trainer / fitness coaching website with a real booking flow and a secure trainer dashboard, built end-to-end with **React + TypeScript + Vite + Supabase**.

- High-end public site with niche-specific imagery, premium typography, and a polished 4-step booking flow.
- Real Supabase auth + admin-only dashboard with full CRUD for services, hours, blocked dates, and trainer settings.
- Slot generation powered by `business_hours`, `services.duration_minutes`, `trainer_settings.slot_interval_minutes`, `trainer_settings.booking_notice_hours`, blocked dates, and busy times from `get_booked_slots` (visitors cannot read `appointments`; the database re-checks every request and refuses double bookings).

---

## 1. Quick start

```bash
npm install
cp .env.example .env   # fill in Supabase URL + anon key
npm run dev            # http://localhost:5173
```

### Environment variables

In `.env` (used via `import.meta.env`):

```
VITE_SUPABASE_URL=PASTE_YOUR_SUPABASE_URL_HERE
VITE_SUPABASE_ANON_KEY=PASTE_YOUR_PUBLISHABLE_KEY_HERE
```

The Supabase client lives at [src/lib/supabase.ts](src/lib/supabase.ts) — never hardcode credentials inside components.

---

## 2. Supabase setup

1. Create a Supabase project.
2. Open the **SQL editor** and run [supabase/schema.sql](supabase/schema.sql). This creates every required table, enables RLS, defines policies, and seeds default data.
3. In **Authentication → Users**, create your trainer account (email + password).
4. In **SQL editor**, grant that user admin access:

```sql
insert into public.admin_users (user_id)
values ('PASTE_THE_USER_UUID_FROM_AUTH_USERS');
```

5. Sign in at `/admin/login`. The dashboard becomes available immediately after the admin check resolves.

### Database schema

| Table | Purpose |
| --- | --- |
| `services` | Programs offered. Only `is_active = true` are exposed publicly. |
| `appointments` | Bookings — `pending / confirmed / cancelled / completed`. |
| `business_hours` | Per-weekday open/close times. Closed days hide on the calendar. |
| `blocked_dates` | One-off date blocks (vacations, holidays). |
| `trainer_settings` | Identity + slot interval + booking notice. |
| `admin_users` | Maps `auth.users.id` → admin. **Admin access is checked by `user_id`, never by email.** |

---

## 3. Project layout

```
src/
├── App.tsx                       # routes
├── main.tsx                      # entry + providers
├── context/
│   ├── AuthProvider.tsx          # session, isAdmin, signIn, signOut
│   └── ToastProvider.tsx         # toast() helper
├── lib/
│   ├── supabase.ts               # client (env-driven)
│   ├── availability.ts           # buildAvailableSlots(), buildBookingPayload()
│   ├── format.ts                 # safe time/date formatters
│   └── images.ts                 # niche-specific image map (easy to swap)
├── types/database.ts             # row types for Supabase tables
├── pages/
│   ├── PublicSite.tsx            # public site shell, loads services & settings
│   └── admin/
│       ├── AdminLayout.tsx       # sidebar + topbar shell
│       ├── AdminLogin.tsx        # Supabase password auth
│       ├── OverviewPage.tsx      # stats, upcoming, pending
│       ├── AppointmentsPage.tsx  # filter + status update + drawer detail
│       ├── ServicesPage.tsx      # full CRUD + activate/deactivate
│       ├── BusinessHoursPage.tsx # editor for all 7 days
│       ├── BlockedDatesPage.tsx  # add/remove date blocks
│       └── TrainerSettingsPage.tsx
└── components/
    ├── public/                   # Navbar, Hero, Services, About, Booking, Calendar, Footer
    ├── admin/                    # Sidebar, Topbar, StatCard, StatusPill, Drawer, ConfirmModal, …
    └── shared/Logo.tsx
```

---

## 4. Booking flow

`Booking.tsx` orchestrates 4 steps and produces a normalized payload via `buildBookingPayload`:

1. **Pick a service** — populated from `services` (active only).
2. **Pick a date and time** — `Calendar` disables closed weekdays, blocked dates, and dates inside the booking notice. `buildAvailableSlots` then generates `{ start: Date, end: Date, label }[]` using `business_hours`, `services.duration_minutes`, `trainer_settings.slot_interval_minutes`, and the overlap rule:

   ```
   new_start < existing_end AND new_end > existing_start
   ```

   Busy times come from `get_booked_slots` (pending and confirmed only).

3. **Enter details** — full name, email, phone, optional notes.
4. **Success** — confirmation screen with a polished summary card.

The booking payload only ever stores **real `Date` objects formatted with `format`** — never raw template strings — see [src/lib/format.ts](src/lib/format.ts).

---

## 5. Admin auth (real, no fake local auth)

`AuthProvider` uses `supabase.auth.signInWithPassword`, then queries `admin_users` by `user_id`. While the check is in flight, `RequireAdmin` shows a "Verifying access" splash — it never redirects to login until the check finishes. If the user is signed in but not in `admin_users`, they see an explicit "You are signed in, but you are not authorized as an admin." screen with a sign-out action.

---

## 6. Customizing imagery

All public-site image URLs live in [src/lib/images.ts](src/lib/images.ts) under `IMAGES`. Service-specific images are matched by keyword in the service name (`strength`, `mobility`, `assessment`, `small group`, `conditioning`, etc.). Replace any URL to swap photography across the site.

---

## 7. Available scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server. |
| `npm run build` | Type-check, then build for production into `dist/`. |
| `npm run preview` | Preview the production build locally. |

---

## 8. Branding & tone

This is a personal trainer / fitness coaching brand. Copy and visuals avoid spa, salon, barbershop, clinical, and weight-loss / before-after framing. Focus is on strength, mobility, conditioning, assessment, and sustainable progress.

---

## 9. Troubleshooting

### Database setup is out of date

The booking section says "Online booking needs a database update." when this Supabase project was created with an earlier version of the setup SQL, before the booking rules (the busy-times function `get_booked_slots` and the business time zone).

- The Full Setup SQL is for a new, empty project. On an existing project it stops at the first table that already exists.
- **Site not live yet:** create a new Supabase project, run the latest Full Setup SQL from the guide, then update `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
- **Live site with real bookings:** don't delete anything. Contact Profit Studio support at https://profitstudio.app/support for help updating the existing database.
