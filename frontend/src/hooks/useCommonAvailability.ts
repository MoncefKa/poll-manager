import { useMemo } from 'react';
import type { EventWithDetails } from '../types/database';
import type { CommonTimeSlot } from '../types/ui';

export function useCommonAvailability(event: EventWithDetails | null) {
  return useMemo<CommonTimeSlot[]>(() => {
    if (!event) return [];

    const voterNames = new Set<string>();
    event.time_slots.forEach((slot) => {
      slot.votes.forEach((vote) => voterNames.add(vote.voter_name));
    });

    const total_voters = voterNames.size;

    return event.time_slots
      .map((slot) => {
        const available_voters = Array.from(new Set(slot.votes.filter((vote) => vote.is_available).map((vote) => vote.voter_name)));
        const unavailable_voters = Array.from(new Set(slot.votes.filter((vote) => !vote.is_available).map((vote) => vote.voter_name)));

        return {
          slot,
          available_voters,
          unavailable_voters,
          available_count: available_voters.length,
          total_voters,
          is_common_for_all: total_voters > 0 && available_voters.length === total_voters,
        };
      })
      .sort((a, b) => Number(b.is_common_for_all) - Number(a.is_common_for_all) || b.available_count - a.available_count);
  }, [event]);
}
