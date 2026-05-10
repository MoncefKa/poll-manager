import { Send } from 'lucide-react';
import { useState } from 'react';
import { createEvent } from '../../features/events/eventsSlice';
import { useEventForm } from '../../hooks/useEventForm';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { ProposedTimesEditor } from './ProposedTimesEditor';
import { ShareEventModal } from './ShareEventModal';

export function EventCreationForm() {
  const dispatch = useAppDispatch();
  const { activeEvent, status, error } = useAppSelector((state) => state.events);
  const { fields, setters, payload, validation } = useEventForm();
  const [shareOpen, setShareOpen] = useState(false);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (validation) return;
    const result = await dispatch(createEvent(payload));
    if (createEvent.fulfilled.match(result)) setShareOpen(true);
  };

  return (
    <>
      <Card className="form-card">
        <form className="poll-form" onSubmit={handleSubmit}>
          <div className="section-heading">
            <span className="eyebrow">New meeting poll</span>
            <h1>Create a poll for your next meeting</h1>
            <p>Propose multiple times, share the link, collect votes, and finalize the common time through your backend.</p>
          </div>

          <Input label="Meeting title" value={fields.title} onChange={(event) => setters.setTitle(event.target.value)} placeholder="Weekly sync" required />
          <Textarea label="Description" value={fields.description} onChange={(event) => setters.setDescription(event.target.value)} rows={4} placeholder="Add context, agenda, or notes for voters..." />

          <ProposedTimesEditor time_slots={fields.time_slots} onAdd={setters.addSlot} onRemove={setters.removeSlot} onChange={setters.updateSlot} />

          {validation ? <div className="alert warning">{validation}</div> : null}
          {error ? <div className="alert danger">{error}</div> : null}

          <div className="form-actions">
            <Button type="submit" disabled={Boolean(validation) || status === 'loading'}>
              <Send size={16} /> {status === 'loading' ? 'Creating...' : 'Create poll'}
            </Button>
          </div>
        </form>
      </Card>
      <ShareEventModal event={activeEvent} open={shareOpen} onClose={() => setShareOpen(false)} />
    </>
  );
}
