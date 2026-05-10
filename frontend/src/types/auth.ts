import type { Session, User } from '@supabase/supabase-js';

export type AuthStatus = 'idle' | 'loading' | 'authenticated' | 'anonymous' | 'error';

export interface AuthState {
  user: User | null;
  session: Session | null;
  status: AuthStatus;
  error: string | null;
}

export interface AuthCredentials {
  email: string;
  password: string;
}
