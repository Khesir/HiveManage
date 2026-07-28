# HiveManage — Project Summary

## Overview

HiveManage is a business management system I designed and built for small-to-mid-sized retail/service businesses that need one tool to run employees, inventory, sales, and customers instead of juggling spreadsheets and disconnected apps. It ships as a desktop app (Electron) backed by a self-hosted REST API, with role-based views for Admin, Sales, and Tech staff, each scoped to their own location(s) and responsibilities.

**Stack:** React + Vite + Electron (desktop client), Express + TypeScript (API), PostgreSQL + Drizzle ORM (database), JWT-based auth.

## The problem

The business this was built for ran on manual processes: sales were tracked ad hoc, nobody had a single view of inventory across locations, and there was no accountability for who touched what stock, sold what, or logged in as whom. I set out to build a single system that:
- Lets sales staff ring up a sale without friction, while still capturing customer and payment data.
- Gives every location its own scoped view of stock and staff, instead of one flat pool everyone can see and edit.
- Enforces who can do what — an Admin manages the business; Sales/Tech operate within their lane.

## What I built

- **Point-of-sale flow**: product search/cart → optional customer (walk-in by default, searchable, or create-new inline) → payment, designed so browsing products is never blocked by a mandatory customer step.
- **Role-scoped dashboards**: Admin gets a business-wide overview (sales, revenue, incoming orders, activity feeds); Sales gets a personal dashboard (sales today, revenue, customers served); Tech gets an assigned-job-orders board — each a separate route from the day-to-day work screen (POS / job orders), not conflated into one.
- **Employee & location management**: Admin-only CRUD for employees and locations, with employees locked to the specific location(s) they're assigned to — enforced both in the UI (location switcher, product views) and at the API layer, not just hidden client-side.
- **Auth hardening**: sessions are force-logged-out when the JWT expires (a global response interceptor catches every 401), and logout reliably clears state and redirects even if the server-side sign-out call fails.
- **Desktop app**: custom window chrome (drag region, minimize/maximize/close) built on a frameless Electron window, full light/dark theming driven by a single CSS variable system, and a themed scrollbar/UI pass throughout.

## Screenshots

**Admin dashboard** — business-wide stats, revenue, and a live activity feed of what just happened across the system.
![Admin dashboard](docs/images/adminview.png)

**Employee & Accounts** — staff roster, roles, and per-employee profile (personal info, employment info, status).
![Employee management](docs/images/employeemodulleview.png)

**Inventory / Products** — catalog with per-location stock, supplier links, and a detail panel for quick edits or new purchase orders.
![Inventory management](docs/images/inventoryview.png)

**Point of Sale** — product grid with a running cart, scoped to the selected location, built for one-handed speed at checkout.
![Sales / POS](docs/images/salesview.png)

**Technician dashboard** — job orders assigned to the logged-in technician, with at-a-glance open/completed counts.
![Technician view](docs/images/technicianview.png)

## How I built it — a few problems worth calling out

**1. A theme system built on one set of CSS variables, not per-component patches.**
Rather than styling every button and card individually for light/dark mode, I built the whole UI on a small set of semantic CSS variables (`--ink`, `--paper`, `--sunk`, `--brand-accent`, etc.) with light and dark value sets defined once. Every component just references the variable, not a color — so the theme toggle Just Works everywhere, and the one place I *did* want a component to stay visually fixed regardless of theme (e.g. an inverted toast, a status badge on a colored chip) I could opt out explicitly instead of fighting the system.

**2. Designing the checkout flow around how a cashier actually works.**
Point-of-sale software lives or dies on friction at the register. I designed the flow as browse → cart → optional customer → pay, with customer capture (walk-in, search-existing, or create-new inline) never blocking the ability to see and ring up products — and kept a single shared piece of state for "which customer is this sale for" so the quick-sale popup and the full checkout screen never disagree with each other.

**3. Treating the database migration history as a real artifact, not a black box.**
Standing up a new table hit a wall: the migration tool refused to run because two migration snapshots pointed at the same parent, a sign the history had drifted from what was actually applied. Instead of nuking and regenerating (which risks silently diverging from the live database), I traced the actual dependency chain between snapshots, cross-checked it against the database's own applied-migrations record to confirm which history was real, and repaired only the broken link.

**4. Enforcing access control at the API, not the UI.**
"Employees shouldn't see other locations' data" is easy to fake with a client-side `if`. I modeled it as a proper many-to-many employee↔location relationship in the database, enforced it server-side (a request for another location's data is rejected by the API, not just hidden by the UI), and made the Admin bypass explicit and intentional rather than an accident of role-checking order.

## Internal tooling

Beyond the app itself, I built the tooling to develop and demo it:

- **`dev.py`** — a small Python script that runs the backend and frontend concurrently from one command, streaming both processes' output interleaved with colored, `docker-compose`-style prefixes per line (config-driven via `dev.config.json`, so adding a third service is a one-line change). Cross-platform process-group teardown on Ctrl+C so nothing is left running.
- **Docker** — PostgreSQL runs in a container via `docker-compose`, so the whole team gets an identical database with one command (`npm run db:start`) instead of managing local Postgres installs.
- **Drizzle Kit** — schema-as-code migrations (`db:generate` / `db:migrate`), so every schema change is a reviewable, versioned SQL file rather than a manual `ALTER TABLE` someone forgets to share.
- **Seed script** (`drizzle/seed.ts`) — builds a full, internally-consistent demo dataset (employees correctly matched to their roles, products with per-location stock, purchase orders, completed sales, job orders with assigned technicians) by driving the same service layer the API uses, not raw inserts that could drift from real business rules.

## Why it matters

Every decision here — the CSS variable system, the shared checkout state, the migration repair, the server-side location enforcement, even the dev tooling — comes from the same instinct: solve the actual underlying problem once, in the right layer, instead of patching each symptom where it happens to surface. That's the pattern I'd want a reviewer of this project to notice: not just "it works," but "the design matches the problem."
