import { CalendarCheck2, Check, Loader2, MapPin, RefreshCcw, Share2, Video } from 'lucide-react';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AvailabilityGrid } from '../components/polls/AvailabilityGrid';
import { TeamsMeetingModal } from '../components/polls/TeamsMeetingModal';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useAuth } from '../hooks/useAuth';
import { useCommonSlots } from '../hooks/useCommonSlots';
import { usePoll } from '../hooks/usePoll';
import { saveTeamsMeeting, submitVote } from '../services/pollsService';
import { createTeamsMeeting } from '../services/teamsService';
import type { PollResult } from '../types';

export function VotePollPage() {
  const { publicId } = useParams<{ publicId: string }>();
  const { user } = useAuth();
  const { poll, loading, error, loadPoll } = usePoll();
  const { results, commonSlots, totalVoters } = useCommonSlots(poll);
  const [selectedOptions, setSelectedOptions] = useState<string[]>([]);
  const [voterName, setVoterName] = useState('');
  const [voterEmail, setVoterEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [teamsModalOpen, setTeamsModalOpen] = useState(false);
  const [teamsNote, setTeamsNote] = useState<string | null>(null);

  const isOwner = Boolean(user && poll && poll.owner_id === user.id);
  const pollLink = useMemo(() => (publicId ? `${window.location.origin}/poll/${publicId}` : ''), [publicId]);

  useEffect(() => {
    if (publicId) loadPoll(publicId);
  }, [publicId, loadPoll]);

  useEffect(() => {
    if (user?.user_metadata?.full_name) setVoterName(user.user_metadata.full_name);
    else if (user?.email) setVoterName(user.email.split('@')[0]);
    if (user?.email) setVoterEmail(user.email);
  }, [user]);

  function toggleOption(optionId: string) {
    setSelectedOptions((current) =>
      current.includes(optionId) ? current.filter((id) => id !== optionId) : [...current, optionId]
    );
  }

  async function handleVote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!poll) return;
    if (!voterName.trim()) return;
    if (selectedOptions.length === 0) {
      setMessage('Please select at least one time where you are available.');
      return;
    }

    setSubmitting(true);
    setMessage(null);

    const fallbackKey = voterEmail.trim().toLowerCase() || voterName.trim().toLowerCase().replace(/\s+/g, '-');
    const voterKey = user?.id ?? fallbackKey;

    try {
      await submitVote({
        pollId: poll.id,
        voterId: user?.id ?? null,
        voterName: voterName.trim(),
        voterEmail: voterEmail.trim() || null,
        voterKey,
        allOptionIds: poll.poll_options.map((option) => option.id),
        selectedOptionIds: selectedOptions,
      });
      setMessage('Your vote was saved. Results updated below.');
      await loadPoll(poll.public_id);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : 'Could not submit vote.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateTeams(slot: PollResult) {
    if (!poll) return;
    const response = await createTeamsMeeting({
      title: poll.title,
      startsAt: slot.starts_at,
      endsAt: slot.ends_at,
      location: poll.location,
      pollPublicId: poll.public_id,
    });
    await saveTeamsMeeting(poll.id, slot.id, response.joinUrl);
    setTeamsNote(response.note);
    setTeamsModalOpen(false);
    await loadPoll(poll.public_id);
  }

  if (loading) return <main className="page-shell"><div className="loader-card">Loading poll...</div></main>;
  if (error) return <main className="page-shell"><p className="alert error">{error}</p></main>;
  if (!poll) return <main className="page-shell"><p className="empty-state">Poll not found.</p></main>;

  return (
    <main className="page-shell vote-page">
      <section className="panel poll-header">
        <div>
          <span className={`status ${poll.status}`}>{poll.status}</span>
          <h1>{poll.title}</h1>
          <p>{poll.description || 'Vote for the times that work for you.'}</p>
          <div className="poll-meta">
            <span><MapPin size={16} /> {poll.location || 'Location not specified'}</span>
            <span><CalendarCheck2 size={16} /> {poll.poll_options.length} proposed times</span>
          </div>
        </div>
        <div className="header-actions">
          <Button variant="secondary" onClick={() => navigator.clipboard.writeText(pollLink)}><Share2 size={16} /> Copy link</Button>
          <Button variant="ghost" onClick={() => loadPoll(poll.public_id)}><RefreshCcw size={16} /> Refresh</Button>
        </div>
      </section>

      {poll.teams_join_url ? (
        <section className="panel teams-created">
          <Video size={22} />
          <div>
            <h2>Meeting selected</h2>
            <p>The poll is closed and a Teams meeting link was saved.</p>
            <a href={poll.teams_join_url} target="_blank" rel="noreferrer">Open Teams meeting</a>
          </div>
        </section>
      ) : null}

      <section className="vote-layout">
        <form className="panel form-stack" onSubmit={handleVote}>
          <div className="section-title compact">
            <div>
              <p className="eyebrow">Your vote</p>
              <h2>Select every time that works</h2>
            </div>
          </div>

          <Input label="Your name" value={voterName} onChange={(event) => setVoterName(event.target.value)} required />
          <Input label="Email" type="email" value={voterEmail} onChange={(event) => setVoterEmail(event.target.value)} hint="Optional for invitees, automatic for logged-in users." />

          <div className="option-stack">
            {poll.poll_options.map((option) => (
              <label className="option-card" key={option.id}>
                <input
                  type="checkbox"
                  checked={selectedOptions.includes(option.id)}
                  onChange={() => toggleOption(option.id)}
                  disabled={poll.status === 'closed'}
                />
                <span>
                  <strong>{option.label || formatDay(option.starts_at)}</strong>
                  <small>{formatDateRange(option.starts_at, option.ends_at)}</small>
                </span>
              </label>
            ))}
          </div>

          {message ? <p className="alert success"><Check size={15} /> {message}</p> : null}
          <Button type="submit" disabled={submitting || poll.status === 'closed'}>
            {submitting ? <Loader2 className="spin" size={17} /> : <Check size={17} />}
            Submit availability
          </Button>
        </form>

        <aside className="panel recommendation-card">
          <p className="eyebrow">Recommendation</p>
          <h2>{commonSlots.length ? 'Common time found' : 'Waiting for a common time'}</h2>
          <p>
            {commonSlots.length
              ? 'Every voter is available for at least one proposed time. The poll owner can now create the Teams meeting.'
              : 'As people vote, this panel will show whether everyone shares the same available time.'}
          </p>
          {commonSlots[0] ? <strong>{formatDateRange(commonSlots[0].starts_at, commonSlots[0].ends_at)}</strong> : null}
          {isOwner && commonSlots.length > 0 && poll.status === 'active' ? (
            <Button onClick={() => setTeamsModalOpen(true)}><Video size={17} /> Create Teams meeting</Button>
          ) : null}
          {teamsNote ? <p className="alert success">{teamsNote}</p> : null}
        </aside>
      </section>

      <AvailabilityGrid results={results} totalVoters={totalVoters} />

      {teamsModalOpen ? <TeamsMeetingModal slots={commonSlots} onClose={() => setTeamsModalOpen(false)} onCreate={handleCreateTeams} /> : null}
    </main>
  );
}

function formatDay(date: string) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date(date));
}

function formatDateRange(start: string, end: string) {
  const formatter = new Intl.DateTimeFormat(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${formatter.format(new Date(start))} → ${formatter.format(new Date(end))}`;
}
