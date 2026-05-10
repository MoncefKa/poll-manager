import { supabase } from "../lib/supabase";
import type {
  CreateEventPayload,
  EventWithDetails,
  FinalizeEventPayload,
  SubmitVotePayload,
  Vote,
} from "../types/database";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL ?? "";

async function getAuthHeaders(): Promise<Record<string, string>> {
  const {
    data: { session },
  } = await supabase.auth.getSession();

  return {
    "Content-Type": "application/json",
    ...(session?.access_token
      ? { Authorization: `Bearer ${session.access_token}` }
      : {}),
  };
}

async function getMyEvents(): Promise<EventWithDetails[]> {
  const response = await fetch(`${API_BASE_URL}/api/events`, {
    headers: await getAuthHeaders(),
  });

  if (!response.ok) throw new Error("Failed to fetch events");
  return response.json();
}

async function getEventById(eventId: string): Promise<EventWithDetails> {
  const response = await fetch(`${API_BASE_URL}/api/events/${eventId}`, {
    headers: await getAuthHeaders(),
  });

  if (!response.ok) throw new Error("Failed to fetch event");
  return response.json();
}

async function createEvent(payload: CreateEventPayload): Promise<EventWithDetails> {
  const response = await fetch(`${API_BASE_URL}/api/events`, {
    method: "POST",
    headers: await getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw new Error("Failed to create event");
  return response.json();
}

async function submitVotes(
  event_id: string,
  payloads: SubmitVotePayload[],
): Promise<EventWithDetails> {
  const headers = await getAuthHeaders();

  await Promise.all(
    payloads.map((payload) =>
      fetch(`${API_BASE_URL}/api/votes`, {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      }).then((r) => {
        if (!r.ok) throw new Error("Failed to submit vote");
        return r.json() as Promise<Vote>;
      }),
    ),
  );

  return getEventById(event_id);
}

async function finalizeEvent(
  eventId: string,
  payload: FinalizeEventPayload,
): Promise<EventWithDetails> {
  const response = await fetch(`${API_BASE_URL}/api/events/${eventId}/finalize`, {
    method: "POST",
    headers: await getAuthHeaders(),
    body: JSON.stringify(payload),
  });

  if (!response.ok) throw new Error("Failed to finalize event");
  return response.json();
}

async function deleteEvent(eventId: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/api/events/${eventId}`, {
    method: "DELETE",
    headers: await getAuthHeaders(),
  });

  if (!response.ok) throw new Error("Failed to delete event");
}

export const eventsApi = {
  getMyEvents,
  getEventById,
  createEvent,
  submitVotes,
  finalizeEvent,
  deleteEvent,
};
