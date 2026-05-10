import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { eventsApi } from '../../services/eventsApi';
import type { CreateEventPayload, EventWithDetails, FinalizeEventPayload, SubmitVotePayload } from '../../types/database';
import type { RequestStatus } from '../../types/ui';

interface EventsState {
  items: EventWithDetails[];
  activeEvent: EventWithDetails | null;
  status: RequestStatus;
  error: string | null;
}

const initialState: EventsState = {
  items: [],
  activeEvent: null,
  status: 'idle',
  error: null,
};

export const fetchMyEvents = createAsyncThunk('events/fetchMyEvents', async () => {
  return eventsApi.getMyEvents();
});

export const createEvent = createAsyncThunk('events/createEvent', async (payload: CreateEventPayload) => {
  return eventsApi.createEvent(payload);
});

export const fetchEventById = createAsyncThunk('events/fetchEventById', async (event_id: string) => {
  return eventsApi.getEventById(event_id);
});

export const submitEventVotes = createAsyncThunk(
  'events/submitEventVotes',
  async ({ event_id, payloads }: { event_id: string; payloads: SubmitVotePayload[] }) => {
    return eventsApi.submitVotes(event_id, payloads);
  },
);

export const finalizeEvent = createAsyncThunk(
  'events/finalizeEvent',
  async ({ event_id, payload }: { event_id: string; payload: FinalizeEventPayload }) => {
    return eventsApi.finalizeEvent(event_id, payload);
  },
);

export const deleteEvent = createAsyncThunk('events/deleteEvent', async (event_id: string) => {
  await eventsApi.deleteEvent(event_id);
  return event_id;
});

const eventsSlice = createSlice({
  name: 'events',
  initialState,
  reducers: {
    setActiveEvent(state, action: PayloadAction<EventWithDetails | null>) {
      state.activeEvent = action.payload;
    },
    clearEventError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMyEvents.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchMyEvents.fulfilled, (state, action) => {
        state.status = 'success';
        state.items = action.payload;
      })
      .addCase(fetchMyEvents.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message ?? 'Failed to load events';
      })
      .addCase(createEvent.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(createEvent.fulfilled, (state, action) => {
        state.status = 'success';
        state.items.unshift(action.payload);
        state.activeEvent = action.payload;
      })
      .addCase(createEvent.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message ?? 'Failed to create event';
      })
      .addCase(fetchEventById.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchEventById.fulfilled, (state, action) => {
        state.status = 'success';
        state.activeEvent = action.payload;
      })
      .addCase(fetchEventById.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message ?? 'Failed to load event';
      })
      .addCase(submitEventVotes.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(submitEventVotes.fulfilled, (state, action) => {
        state.status = 'success';
        state.activeEvent = action.payload;
      })
      .addCase(submitEventVotes.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message ?? 'Failed to submit vote';
      })
      .addCase(finalizeEvent.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(finalizeEvent.fulfilled, (state, action) => {
        state.status = 'success';
        state.activeEvent = action.payload;
        const index = state.items.findIndex((item) => item.id === action.payload.id);
        if (index >= 0) state.items[index] = action.payload;
      })
      .addCase(finalizeEvent.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message ?? 'Failed to finalize event';
      })
      .addCase(deleteEvent.pending, (state) => {
        state.error = null;
      })
      .addCase(deleteEvent.fulfilled, (state, action) => {
        state.items = state.items.filter((item) => item.id !== action.payload);
        if (state.activeEvent?.id === action.payload) state.activeEvent = null;
      })
      .addCase(deleteEvent.rejected, (state, action) => {
        state.status = 'error';
        state.error = action.error.message ?? 'Failed to delete event';
      });
  },
});

export const { setActiveEvent, clearEventError } = eventsSlice.actions;
export default eventsSlice.reducer;
