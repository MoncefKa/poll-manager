import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import type { Session, User } from "@supabase/supabase-js";
import type { AuthState } from "../../types/auth";

const initialState: AuthState = {
  user: null,
  session: null,
  status: "loading",
  error: null,
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    authLoading(state) {
      state.status = "loading";
      state.error = null;
    },

    authReady(
      state,
      action: PayloadAction<{ user: User | null; session: Session | null }>,
    ) {
      state.user = action.payload.user;
      state.session = action.payload.session;
      state.status = action.payload.session ? "authenticated" : "anonymous";
      state.error = null;
    },

    authFailed(state, action: PayloadAction<string>) {
      state.user = null;
      state.session = null;
      state.status = "anonymous";
      state.error = action.payload;
    },

    signedOut(state) {
      state.user = null;
      state.session = null;
      state.status = "anonymous";
      state.error = null;
    },
  },
});

export const { authLoading, authReady, authFailed, signedOut } =
  authSlice.actions;

export default authSlice.reducer;
