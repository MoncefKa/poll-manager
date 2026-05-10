import type { TimeSlotWithVotes } from './database';

export interface TimeSlotDraft {
  start_time: string;
  end_time: string;
}

export interface CommonTimeSlot {
  slot: TimeSlotWithVotes;
  available_voters: string[];
  unavailable_voters: string[];
  available_count: number;
  total_voters: number;
  is_common_for_all: boolean;
}

export type RequestStatus = 'idle' | 'loading' | 'success' | 'error';
