import type { CreateEventPayload, EventWithDetails, FinalizeEventPayload, SubmitVotePayload, Vote } from '../types/database';

const STORAGE_KEY = 'meetpoll-pro-mock-events-v2';

const readEvents = (): EventWithDetails[] => {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as EventWithDetails[]) : [];
};

const writeEvents = (events: EventWithDetails[]) => localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
const id = (prefix: string) => `${prefix}_${Math.random().toString(36).slice(2, 10)}`;

export const mockEvents = {
  async getMyEvents() {
    return readEvents();
  },

  async createEvent(payload: CreateEventPayload) {
    const event_id = id('event');
    const event: EventWithDetails = {
      id: event_id,
      title: payload.title,
      description: payload.description ?? null,
      final_meeting_link: null,
      created_at: new Date().toISOString(),
      time_slots: payload.time_slots.map((slot) => ({
        id: id('slot'),
        event_id,
        start_time: slot.start_time,
        end_time: slot.end_time,
        votes: [],
      })),
    };

    const events = readEvents();
    writeEvents([event, ...events]);
    return event;
  },

  async getEventById(event_id: string) {
    const event = readEvents().find((item) => item.id === event_id);
    if (!event) throw new Error('Event not found in mock storage');
    return event;
  },

  async submitVotes(event_id: string, payloads: SubmitVotePayload[]) {
    const events = readEvents();
    const eventIndex = events.findIndex((item) => item.id === event_id);
    if (eventIndex === -1) throw new Error('Event not found in mock storage');

    const event = events[eventIndex];
    const voter_name = payloads[0]?.voter_name;

    const updatedSlots = event.time_slots.map((slot) => {
      const incoming = payloads.find((payload) => payload.time_slot_id === slot.id);
      if (!incoming) return slot;

      const newVote: Vote = {
        id: id('vote'),
        time_slot_id: incoming.time_slot_id,
        voter_name: incoming.voter_name,
        is_available: incoming.is_available,
        created_at: new Date().toISOString(),
      };

      return {
        ...slot,
        votes: [...slot.votes.filter((vote) => vote.voter_name !== voter_name), newVote],
      };
    });

    const updatedEvent: EventWithDetails = { ...event, time_slots: updatedSlots };
    events[eventIndex] = updatedEvent;
    writeEvents(events);
    return updatedEvent;
  },

  async finalizeEvent(event_id: string, payload: FinalizeEventPayload) {
    const events = readEvents();
    const eventIndex = events.findIndex((item) => item.id === event_id);
    if (eventIndex === -1) throw new Error('Event not found in mock storage');

    const updatedEvent: EventWithDetails = {
      ...events[eventIndex],
      final_meeting_link: `https://teams.microsoft.com/l/meetup-join/mock-${payload.winning_time_slot_id}`,
    };

    events[eventIndex] = updatedEvent;
    writeEvents(events);
    return updatedEvent;
  },
};
