import { useCallback, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import {
  authFailed,
  authLoading,
  authReady,
  signedOut,
} from "../features/auth/authSlice";
import { useAppDispatch, useAppSelector } from "../store/hooks";
import type { AuthCredentials } from "../types/auth";

let authInitialized = false;

export function useAuth() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const auth = useAppSelector((state) => state.auth);

  useEffect(() => {
    if (authInitialized) return;
    authInitialized = true;

    // onAuthStateChange fires immediately with INITIAL_SESSION on subscribe,
    // so it covers both initial hydration and later changes — no separate
    // getSession() call needed (which races with sign-in).
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      dispatch(
        authReady({
          user: session?.user ?? null,
          session,
        }),
      );
    });

    return () => {
      subscription.unsubscribe();
      authInitialized = false;
    };
  }, [dispatch]);

  const signIn = useCallback(
    async ({ email, password }: AuthCredentials) => {
      dispatch(authLoading());

      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        dispatch(authFailed(error.message));
        throw error;
      }

      dispatch(
        authReady({
          user: data.session?.user ?? null,
          session: data.session ?? null,
        }),
      );

      navigate("/");
    },
    [dispatch, navigate],
  );

  const signUp = useCallback(
    async ({ email, password }: AuthCredentials) => {
      dispatch(authLoading());

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
      });

      if (error) {
        dispatch(authFailed(error.message));
        throw error;
      }

      dispatch(
        authReady({
          user: data.session?.user ?? null,
          session: data.session ?? null,
        }),
      );

      if (!data.session) {
        throw new Error(
          "Account created, but no active session. Check email confirmation settings in Supabase.",
        );
      }

      navigate("/");
    },
    [dispatch, navigate],
  );

  const signOut = useCallback(async () => {
    await supabase.auth.signOut();
    dispatch(signedOut());
    navigate("/auth");
  }, [dispatch, navigate]);

  return {
    ...auth,
    isAuthenticated: auth.status === "authenticated",
    signIn,
    signUp,
    signOut,
  };
}
