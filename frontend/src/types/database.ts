// src/types/database.ts

// --- Base Table Types ---
// These match the exact rows stored in your Supabase database.

export interface Profile {
  id: string; // UUID matches auth.users
  display_name: string | null;
  email: string;
}

export interface Event {
  id: string; // UUID
  title: string;
  description: string | null;
  final_meeting_link: string | null; // Null until the meeting is finalized
  created_at: string; // ISO 8601 string
}

export interface TimeSlot {
  id: string; // UUID
  event_id: string; // UUID (Foreign Key to Event)
  start_time: string; // ISO 8601 string
  end_time: string; // ISO 8601 string
}

export interface Vote {
  id: string; // UUID
  time_slot_id: string; // UUID (Foreign Key to TimeSlot)
  voter_name: string;
  is_available: boolean;
  created_at: string; // ISO 8601 string
}

// --- API Payload Types ---
// These are the payloads React will SEND to FastAPI

export interface CreateEventPayload {
  title: string;
  description?: string;
  time_slots: {
    start_time: string;
    end_time: string;
  }[];
}

export interface SubmitVotePayload {
  time_slot_id: string;
  voter_name: string;
  is_available: boolean;
}

export interface FinalizeEventPayload {
  winning_time_slot_id: string;
}

// --- Composite Types ---
// These are the nested structures FastAPI will RETURN to React when fetching a full poll

export interface TimeSlotWithVotes extends TimeSlot {
  votes: Vote[];
}

export interface EventWithDetails extends Event {
  time_slots: TimeSlotWithVotes[];
}
