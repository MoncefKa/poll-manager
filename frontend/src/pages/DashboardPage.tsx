import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, CheckCircle2, Clock, Trash2, Vote } from 'lucide-react';
import { deleteEvent, fetchMyEvents } from '../features/events/eventsSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { formatDateTimeRange } from '../utils/date';
import { getEventVoteUrl } from '../config/routes';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { EmptyState } from '../components/ui/EmptyState';

export function DashboardPage() {
  const dispatch = useAppDispatch();
  const { items, status } = useAppSelector((state) => state.events);

  useEffect(() => {
    dispatch(fetchMyEvents());
  }, [dispatch]);

  const totalVotes = items.reduce(
    (total, event) =>
      total +
      (event.time_slots ?? []).reduce(
        (sum, slot) => sum + (slot.votes ?? []).length,
        0,
      ),
    0,
  );
  const finalizedCount = items.filter((event) => Boolean(event.final_meeting_link)).length;

  const handleDelete = (event: React.MouseEvent, eventId: string, title: string) => {
    event.preventDefault();
    event.stopPropagation();
    if (!window.confirm(`Delete "${title}"? This cannot be undone.`)) return;
    dispatch(deleteEvent(eventId));
  };

  return (
    <div className="dashboard">
      <div className="hero-card">
        <div>
          <span className="eyebrow">Dashboard</span>
          <h1>Meeting polls made simple.</h1>
          <p>Create a poll, share it with voters, discover common availability, then send the winning slot to your Teams backend.</p>
        </div>
        <Link to="/events/new"><Button type="button"><CalendarPlus size={16} /> Create poll</Button></Link>
      </div>

      <div className="metric-grid">
        <Card><Clock size={22} /><strong>{items.length}</strong><span>Total events</span></Card>
        <Card><Vote size={22} /><strong>{totalVotes}</strong><span>Votes submitted</span></Card>
        <Card><CheckCircle2 size={22} /><strong>{finalizedCount}</strong><span>Finalized meetings</span></Card>
      </div>

      <Card>
        <div className="section-heading compact">
          <span className="eyebrow">Recent polls</span>
          <h2>Your meeting events</h2>
        </div>

        {status === 'loading' ? <p className="muted">Loading events...</p> : null}
        {items.length === 0 && status !== 'loading' ? (
          <EmptyState title="No polls yet">Create your first meeting poll and the share popup will appear immediately.</EmptyState>
        ) : (
          <div className="poll-list">
            {items.map((event) => (
              <Link to={getEventVoteUrl(event.id)} className="poll-list-item" key={event.id}>
                <div>
                  <strong>{event.title}</strong>
                  <span>{event.time_slots?.[0] ? formatDateTimeRange(event.time_slots[0].start_time, event.time_slots[0].end_time) : 'No time slots'}</span>
                </div>
                <div className="poll-list-meta">
                  <Badge tone={event.final_meeting_link ? 'success' : 'neutral'}>{event.final_meeting_link ? 'finalized' : 'open'}</Badge>
                  <span>{event.time_slots?.length ?? 0} slots</span>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={(e) => handleDelete(e, event.id, event.title)}
                    aria-label={`Delete ${event.title}`}
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
