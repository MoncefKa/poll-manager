import type { ReactNode } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { CalendarCheck2, LogOut, PlusCircle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';

export function AppLayout({ children }: { children: ReactNode }) {
  const { user, signOut } = useAuth();

  return (
    <div className="app-shell">
      <header className="topbar">
        <Link to="/" className="brand">
          <span className="brand-mark"><CalendarCheck2 size={22} /></span>
          <span>MeetPoll Pro</span>
        </Link>
        <nav className="nav-links">
          <NavLink to="/" end>Dashboard</NavLink>
          <NavLink to="/events/new"><PlusCircle size={16} /> New poll</NavLink>
        </nav>
        <div className="user-box">
          <span>{user?.email}</span>
          <Button type="button" variant="ghost" onClick={signOut}>
            <LogOut size={16} /> Sign out
          </Button>
        </div>
      </header>
      <main className="page-container">{children}</main>
    </div>
  );
}
