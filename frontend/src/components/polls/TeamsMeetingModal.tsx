import { CalendarPlus, Loader2, Video, X } from 'lucide-react';
import { useState } from 'react';
import type { PollResult } from '../../types';
import { Button } from '../ui/Button';

interface Props {
  slots: PollResult[];
  onClose: () => void;
  onCreate: (slot: PollResult) => Promise<void>;
}

export function TeamsMeetingModal({ slots, onClose, onCreate }: Props) {
  const [selectedSlotId, setSelectedSlotId] = useState(slots[0]?.id ?? '');
  const [loading, setLoading] = useState(false);
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId) ?? slots[0];

  async function handleCreate() {
    if (!selectedSlot) return;
    setLoading(true);
    try {
      await onCreate(selectedSlot);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card">
        <button className="icon-close" onClick={onClose} aria-label="Close Teams modal"><X size={19} /></button>
        <div className="teams-orb"><Video size={30} /></div>
        <p className="eyebrow">Teams meeting</p>
        <h2>Create the meeting automatically?</h2>
        <p className="muted">Everyone is available for the time below. Confirm to create or schedule the Teams meeting and close the poll.</p>

        <div className="radio-stack">
          {slots.map((slot) => (
            <label className="radio-card" key={slot.id}>
              <input
                type="radio"
                name="teams-slot"
                value={slot.id}
                checked={selectedSlotId === slot.id}
                onChange={() => setSelectedSlotId(slot.id)}
              />
              <span>
                <strong>{slot.label || 'Common meeting time'}</strong>
                <small>{formatDateRange(slot.starts_at, slot.ends_at)}</small>
              </span>
            </label>
          ))}
        </div>

        <div className="modal-actions">
          <Button variant="secondary" onClick={onClose}>Not now</Button>
          <Button onClick={handleCreate} disabled={loading || !selectedSlot}>
            {loading ? <Loader2 className="spin" size={16} /> : <CalendarPlus size={16} />}
            Create in Teams
          </Button>
        </div>
      </div>
    </div>
  );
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
