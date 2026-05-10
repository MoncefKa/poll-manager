import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { PollWithRelations } from '../../types';

interface PollsState {
  currentPoll: PollWithRelations | null;
  loading: boolean;
  error: string | null;
  lastCreatedPublicUrl: string | null;
}

const initialState: PollsState = {
  currentPoll: null,
  loading: false,
  error: null,
  lastCreatedPublicUrl: null,
};

const pollsSlice = createSlice({
  name: 'polls',
  initialState,
  reducers: {
    setPollLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
      if (action.payload) state.error = null;
    },
    setCurrentPoll: (state, action: PayloadAction<PollWithRelations | null>) => {
      state.currentPoll = action.payload;
      state.loading = false;
      state.error = null;
    },
    setPollError: (state, action: PayloadAction<string>) => {
      state.error = action.payload;
      state.loading = false;
    },
    setLastCreatedPublicUrl: (state, action: PayloadAction<string | null>) => {
      state.lastCreatedPublicUrl = action.payload;
    },
  },
});

export const { setPollLoading, setCurrentPoll, setPollError, setLastCreatedPublicUrl } = pollsSlice.actions;
export default pollsSlice.reducer;
