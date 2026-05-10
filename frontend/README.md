# MeetPoll Pro — Frontend Only

React + TypeScript frontend for a meeting poll maker. Supabase is used only for authentication. Events, votes, and Teams meeting creation are sent to your existing backend.

## Main features

- Supabase email/password authentication.
- Dashboard for the logged user.
- Event/poll creation page.
- Share popup with the voting link after creating an event.
- Public voting page for authenticated users and guests.
- Common availability calculation from returned `time_slots[].votes`.
- Teams confirmation modal that sends `FinalizeEventPayload` to your backend.
- Redux-ready structure with slices, typed hooks, services, and exact backend types.

## Install

```bash
npm install
cp .env.example .env
npm run dev
```

## Environment variables

```bash
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
VITE_API_BASE_URL=http://localhost:8000/api
VITE_USE_MOCKS=false
```

Use `VITE_USE_MOCKS=true` to test the UI without your backend.

## Type contract

The frontend uses your exact type names in `src/types/database.ts`:

- `Profile`
- `Event`
- `TimeSlot`
- `Vote`
- `CreateEventPayload`
- `SubmitVotePayload`
- `FinalizeEventPayload`
- `TimeSlotWithVotes`
- `EventWithDetails`

## Expected backend endpoints

You can rename the paths in `src/services/eventsApi.ts` if your FastAPI routes are different.

### Get logged user's events

```http
GET /events
Authorization: Bearer <supabase_access_token>
```

Expected response:

```ts
EventWithDetails[]
```

### Create event

```http
POST /events
Authorization: Bearer <supabase_access_token>
Content-Type: application/json
```

Request body:

```ts
CreateEventPayload
```

Expected response:

```ts
EventWithDetails
```

### Get event by ID

```http
GET /events/:event_id
```

Expected response:

```ts
EventWithDetails
```

### Submit vote

The UI lets the user select multiple available slots. Since your backend type is singular, the frontend sends one request per time slot:

```http
POST /events/:event_id/votes
Content-Type: application/json
Authorization: Bearer <supabase_access_token> # included when user is logged in
```

Request body:

```ts
SubmitVotePayload
```

For selected slots, `is_available` is `true`. For unselected slots, `is_available` is `false`.

Expected response:

```ts
EventWithDetails
```

### Finalize event and create Teams meeting

```http
POST /events/:event_id/finalize
Authorization: Bearer <supabase_access_token>
Content-Type: application/json
```

Request body:

```ts
FinalizeEventPayload
```

Expected response:

```ts
EventWithDetails
```

Your backend should create the Teams meeting and return the updated event with `final_meeting_link` filled.

## Important files

```txt
src/types/database.ts              Exact types from your backend contract
src/lib/supabase.ts                Supabase auth client
src/services/http.ts               Fetch wrapper that attaches Supabase JWT
src/services/eventsApi.ts          Event, vote, and finalize API calls
src/services/mockEvents.ts         Local mock mode for UI testing
src/features/auth/authSlice.ts     Redux auth slice
src/features/events/eventsSlice.ts Redux event slice
src/hooks/useAuth.ts               Supabase session/auth hook
src/hooks/useEventForm.ts          Smooth event creation form state
src/hooks/useCommonAvailability.ts Common time calculation
src/pages/AuthPage.tsx             Login/register page
src/pages/CreateEventPage.tsx      Event creation page
src/pages/VoteEventPage.tsx        Voting page
```
