import type { ReactNode } from 'react';
import { CalendarDays } from 'lucide-react';

export function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="auth-page">
      <section className="auth-hero">
        <div className="hero-glass">
          <div className="brand large">
            <span className="brand-mark"><CalendarDays size={26} /></span>
            <span>MeetPoll Pro</span>
          </div>
          <h1>Find the time everyone can actually attend.</h1>
          <p>Create polished meeting polls, collect votes, reveal common availability, and trigger your existing Teams meeting backend.</p>
          <div className="hero-stats">
            <span><strong>3 steps</strong> Create, share, schedule</span>
            <span><strong>100%</strong> Frontend ready</span>
            <span><strong>JWT</strong> Supabase auth</span>
          </div>
        </div>
      </section>
      <section className="auth-panel">{children}</section>
    </main>
  );
}
