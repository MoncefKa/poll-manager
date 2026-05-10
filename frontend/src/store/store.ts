import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import pollsReducer from '../features/polls/pollsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    polls: pollsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
