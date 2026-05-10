# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Backend (`backend/`, FastAPI + Python)
- Activate the local venv at `backend/env/` (Windows: `backend\env\Scripts\activate`).
- Run dev server: `uvicorn main:app --reload` from inside `backend/`.
- There is no `requirements.txt` checked in — dependencies live in the `backend/env/` virtualenv. Key packages: `fastapi`, `uvicorn`, `pydantic-settings`, `supabase`, `msal`, `httpx`.
- Required env vars (in `backend/.env`): `MSAL_CLIENT_ID`, `MSAL_TENANT_ID`, `MSAL_CLIENT_SECRET`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE`, `SUPABASE_SECRET`.
- No test suite exists yet.

### Frontend (`frontend/`, React + Vite + TypeScript)
- `npm run dev` — Vite dev server on `localhost:5173`.
- `npm run build` — `tsc -b && vite build` (typecheck is part of build).
- `npm run lint` — ESLint over the project.
- `npm run preview` — preview the production build.
- `VITE_DISABLE_AUTH=true` bypasses Supabase auth gating in `App.tsx` for local dev.

## Architecture

This is a Doodle-style meeting scheduler. An authenticated **admin** creates an event with candidate time slots; **public voters** mark availability per slot via a shared link; the admin then **finalizes** a winning slot, which triggers Microsoft Graph to create a real Teams meeting and stores the join URL.

### Backend layout (`backend/`)
- `main.py` — FastAPI app, CORS, mounts `events` and `votes` routers, exposes `/health` for Render.
- `routers/events.py` — admin CRUD on events + `/api/events/{id}/finalize` (creates Teams meeting via Graph and persists `final_meeting_link`). All endpoints except `GET /api/events/{id}` require `get_current_admin_user`.
- `routers/votes.py` — public `POST /api/votes` (no auth).
- `services/supabase_svc.py` — two Supabase clients: `supabase_conn` (publishable key, used only for `auth.get_user` token verification) and `supabase_admin` (**service-role key, bypasses RLS** — used for all data reads/writes). All event reads embed `time_slots(*, votes(*))`; `_normalize_event` defends against null arrays from PostgREST embeds. `delete_event` cascades manually (votes → slots → event).
- `services/msal_svc.py` — MSAL **client-credentials** flow against Graph `.default` scopes; returns an app token. Note: `events.py` calls Graph at `/me/onlineMeetings`, which is a delegated endpoint — using an app token there means a tenant policy / `/users/{id}/onlineMeetings` rewrite may be needed if this breaks in production.
- `dependencies.py` — `HTTPBearer` + `supabase_conn.auth.get_user(token)` to authenticate admin requests.
- `schemas.py` — Pydantic request models (`EventCreate`, `TimeSlotCreate`, `VoterCreate`, `EventFinalize`).
- `config.py` — `pydantic-settings` reading `.env`.

Supabase tables (inferred): `Events` (note capital E), `time_slots` (FK `eventId`), `votes` (FK `time_slots_id`).

### Frontend layout (`frontend/src/`)
Feature-sliced. Pages → hooks → services → Redux slices.
- `pages/` — `DashboardPage`, `CreateEventPage`, `VoteEventPage`, `AuthPage`, `NotFoundPage`.
- `features/{auth,events,polls}/*Slice.ts` — Redux Toolkit slices. **Both `events` and `polls` slices exist** because a rename from "polls" → "events" is partway done; new work should land in `events`. `App.tsx` keeps legacy `/poll/*` and `/polls/*` route aliases redirecting to `/events/*`.
- `services/eventsApi.ts`, `pollsService.ts`, `teamsService.ts`, `http.ts` — backend API clients (attach Supabase JWT for admin routes).
- `lib/supabaseClient.ts` — browser Supabase client used for auth only; data flows through the FastAPI backend.
- `routing/ProtectedRoute.tsx` — auth gate; respects `VITE_DISABLE_AUTH`.
- `components/{layout,ui,events,polls}/` — shared UI primitives plus event/poll-specific composites (e.g. `AvailabilityGrid`, `FinalizeMeetingModal`, `ProposedTimesEditor`).
- `hooks/useAuth.ts`, `useEventForm.ts`, `useCommonAvailability.ts`, `useCommonSlots.ts`, `usePoll.ts` — same poll/event duplication as the slices.

### Auth model
- Admin endpoints: client sends Supabase access token as `Authorization: Bearer …`; backend verifies via `supabase.auth.get_user`.
- Voting: completely public — anyone with an event link can submit a vote. No rate limiting.
- Frontend can be run without auth using `VITE_DISABLE_AUTH=true`; the backend still enforces it.

### Cross-cutting notes
- Backend uses the **service role key** for all data ops, so RLS is not enforced — any authorization logic must live in route handlers.
- Frontend talks only to the FastAPI backend for event/vote data; it never queries Supabase tables directly.
- The repo is mid-refactor: the `polls` → `events` rename is incomplete on the frontend, and `backend/main.py`/`token_handle.py` were recently split into `routers/` + `services/` (uncommitted at time of writing).
