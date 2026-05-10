import { CalendarCheck, LogOut, PlusCircle } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';

export function Navbar() {
  const { user, signOut } = useAuth();

  return (
    <header className="navbar">
      <Link className="brand" to={user ? '/dashboard' : '/auth'}>
        <span className="brand-icon"><CalendarCheck size={22} /></span>
        <span>MeetSync</span>
      </Link>
      <nav className="nav-links">
        {user ? (
          <>
            <NavLink to="/dashboard">Dashboard</NavLink>
            <NavLink to="/create"><PlusCircle size={16} /> Create Poll</NavLink>
            <Button variant="ghost" onClick={signOut}><LogOut size={16} /> Sign out</Button>
          </>
        ) : (
          <NavLink to="/auth">Sign in</NavLink>
        )}
      </nav>
    </header>
  );
}
