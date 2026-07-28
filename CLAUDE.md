# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project overview

HiveManage is a business management system with three sub-systems:
- `backend/` — Express + TypeScript API (README says NestJS but the actual code is plain Express, not Nest)
- `frontend/` — React + Vite + Electron desktop app (Tailwind, ShadCN UI, Zustand)
- Database: self-hosted PostgreSQL (run via `backend/docker-compose.yml`), accessed through Drizzle ORM. There is no Supabase dependency — auth is JWT-based (`backend/lib/jwt.ts`, `backend/lib/password.ts`) and file uploads are written to local disk (`backend/lib/storage.service.ts`, served from `/uploads`).

The backend exposes REST modules for EMS (Employee Management), IMS (Inventory Management), SMS (Sales Management), CMS (Customer Management), payments, and audit/activity logs.

## Common commands

### Backend (`backend/`)
```
npm run dev              # start API with nodemon + ts-node (watches src/index.ts)
npm run build             # tsc build
npm start                 # run compiled dist build
npm test                  # jest (tests matched by *.test.ts)
npm run lint / lint:fix    # eslint
npm run format             # prettier on src/ and test/

npm run db:start           # docker compose up -d postgres (local Postgres container)
npm run db:stop
npm run db:generate        # drizzle-kit generate migration from schema changes
npm run db:migrate         # apply drizzle migrations
npm run db:seed            # run drizzle/seed.ts
npm run db:migrate:seed    # migrate + seed
npm run db:reset:seed      # drop the postgres volume, recreate, migrate + seed
npm run db:studio          # drizzle studio
```
Run a single test: `npx jest path/to/file.test.ts`

Requires Docker Desktop (for the local Postgres container defined in `backend/docker-compose.yml`) and a `.env` based on `backend/.env.sample` (`DATABASE_URL`, `POSTGRES_USER/PASSWORD/DB`, `JWT_SECRET`, `UPLOAD_DIR`, `SERVER_PUBLIC_URL`, `SERVER_PORT`, `NODE_ENV`).

### Frontend (`frontend/`)
```
npm run dev         # vite dev server
npm run web-build    # tsc + vite build (web only, no electron packaging)
npm run build        # tsc + vite build + electron-builder (desktop package)
npm run lint
npm run format
```
Requires `.env` based on `frontend/.env.sample` (`BASE_URL` pointing at the backend).

## Architecture

### Backend module pattern

Every resource under `backend/src/api/<system>/<resource>/` follows the same five-file layout, e.g. `src/api/ems/employee/employee/`:
- `*.route.ts` — Express `Router`, wires middleware + controller methods, mounts sub-resource routers
- `*.controller.ts` — thin HTTP layer: parses `req`, calls the service, shapes the JSON response, always wraps in try/catch and calls `next(error)`
- `*.service.ts` — business logic and Drizzle queries; constructed with the Drizzle `db` instance
- `*.model.ts` — Zod schemas (e.g. `CreateEmployee`, `UpdateEmployee`) used by `validateRequest` middleware
- `*.middlewares.ts` — resource-specific middleware (id validation, multer/file upload handling, etc.)

Routes are aggregated bottom-up: resource route → system index route (e.g. `src/api/ems/index.ts`) → `src/api/index.ts` (`baseRoute`, mounted at `/api/v1` with `AuthGuard`) → `src/app.ts`.

`AuthGuard` (`src/auth/auth.middleware.ts`) is a no-op when `NODE_ENV === 'development'`; in other environments it validates a JWT bearer token (`lib/jwt.ts`, signed with `JWT_SECRET`). Login (`src/auth/auth.service.ts`) checks credentials against the `users` table (`drizzle/schema/ems/schema/users.schema.ts`, email + bcrypt `password_hash`) and issues a token; `employeeRoles.user_id` is a foreign key into `users.user_id`.

Soft deletes are the norm: services set `deleted_at` instead of issuing SQL deletes, and list/read queries filter with `isNull(<table>.deleted_at)`.

### Database (Drizzle)

Schemas live under `backend/drizzle/schema/<system>/schema/` with a per-system barrel `index.ts` (e.g. `drizzle/schema/ems/index.ts`), and `drizzle/schema/type.ts` exports the combined `SchemaType` used to type `PostgresJsDatabase<SchemaType>` throughout services/controllers. After editing a schema file, run `npm run db:generate` then `npm run db:migrate`.

### Path aliases

- Backend: `@/*` → repo root of `backend/` (so `@/lib/...`, `@/drizzle/...`, `@/src/...`).
- Frontend: `@/*` → `frontend/src/*`.

### Frontend structure

- `src/pages/` — route-level components, grouped by system (`admin`, `customer`, `inventory`, `payment`, `sales`, `dashboards`, `_auth`).
- `src/modules/<system>/<resource>/` — the actual feature implementation for a page: list/table/columns components, `create/` forms, `view/` detail views with nested `info-card/`, `dialouge/` (sic), and `settings/` subfolders. `_components` / `_section(s)` prefixed folders hold system-wide shared pieces.
- `src/api/` — axios instance (`axios.ts`) plus per-feature API call + Zustand store files (e.g. `sales-api.tsx` + `sales-state.ts`).
- ShadCN UI components should be added via the ShadCN CLI/`components.json`, not hand-rolled — the frontend README explicitly asks not to build base components (input, button, etc.) manually.
- Electron entry points are in `frontend/electron/` (`main.ts`, `preload.ts`); `npm run build` packages the desktop app via `electron-builder.json5`, `npm run web-build` is web-only.
