import { Loader2, Sparkles } from 'lucide-react';
import { FormEvent, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { InviteModal } from '../components/polls/InviteModal';
import { DraftTimeSlot, TimeSlotPicker } from '../components/polls/TimeSlotPicker';
import { Button } from '../components/ui/Button';
import { Input, Textarea } from '../components/ui/Input';
import { setLastCreatedPublicUrl } from '../features/polls/pollsSlice';
import { useAuth } from '../hooks/useAuth';
import { createPoll } from '../services/pollsService';
import { useAppDispatch } from '../store/hooks';

export function CreatePollPage() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [location, setLocation] = useState('');
  const [slots, setSlots] = useState<DraftTimeSlot[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [inviteLink, setInviteLink] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user) return;
    if (slots.length < 2) {
      setError('Please add at least two meeting time options.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const poll = await createPoll({ title, description, location, options: slots }, user.id);
      const publicUrl = `${window.location.origin}/poll/${poll.public_id}`;
      dispatch(setLastCreatedPublicUrl(publicUrl));
      setInviteLink(publicUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create poll.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page-shell create-page">
      <section className="panel create-intro">
        <p className="eyebrow"><Sparkles size={15} /> Poll builder</p>
        <h1>Create a meeting poll</h1>
        <p>Collect availability from your team, detect the shared time, and create a Teams meeting from the winning slot.</p>
      </section>

      <form className="create-layout" onSubmit={handleSubmit}>
        <section className="panel form-stack">
          <div className="section-title compact">
            <div>
              <p className="eyebrow">Details</p>
              <h2>Meeting information</h2>
            </div>
          </div>
          <Input label="Poll title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Project sync meeting" required />
          <Textarea label="Description" value={description} onChange={(event) => setDescription(event.target.value)} placeholder="What should participants know before voting?" rows={5} />
          <Input label="Meeting place" value={location} onChange={(event) => setLocation(event.target.value)} placeholder="Microsoft Teams / Room A / Hybrid" />
          {error ? <p className="alert error">{error}</p> : null}
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="spin" size={17} /> : <Sparkles size={17} />}
            Create poll and get link
          </Button>
        </section>

        <TimeSlotPicker slots={slots} onChange={setSlots} />
      </form>

      {inviteLink ? <InviteModal link={inviteLink} onClose={() => navigate('/dashboard')} /> : null}
    </main>
  );
}
