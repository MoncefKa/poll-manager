import { Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export interface DraftTimeSlot {
  starts_at: string;
  ends_at: string;
  label?: string;
}

interface Props {
  slots: DraftTimeSlot[];
  onChange: (slots: DraftTimeSlot[]) => void;
}

export function TimeSlotPicker({ slots, onChange }: Props) {
  const [draft, setDraft] = useState<DraftTimeSlot>({ starts_at: '', ends_at: '', label: '' });

  function addSlot() {
    if (!draft.starts_at || !draft.ends_at) return;
    if (new Date(draft.ends_at) <= new Date(draft.starts_at)) return;

    onChange([
      ...slots,
      {
        starts_at: new Date(draft.starts_at).toISOString(),
        ends_at: new Date(draft.ends_at).toISOString(),
        label: draft.label?.trim() || undefined,
      },
    ]);
    setDraft({ starts_at: '', ends_at: '', label: '' });
  }

  function removeSlot(index: number) {
    onChange(slots.filter((_, slotIndex) => slotIndex !== index));
  }

  return (
    <section className="panel soft-panel">
      <div className="section-title">
        <div>
          <p className="eyebrow">Availability</p>
          <h2>Suggest meeting times</h2>
        </div>
        <span className="chip">{slots.length} options</span>
      </div>

      <div className="time-grid">
        <Input
          label="Start"
          type="datetime-local"
          value={draft.starts_at}
          onChange={(event) => setDraft({ ...draft, starts_at: event.target.value })}
        />
        <Input
          label="End"
          type="datetime-local"
          value={draft.ends_at}
          onChange={(event) => setDraft({ ...draft, ends_at: event.target.value })}
        />
        <Input
          label="Label"
          placeholder="Morning session"
          value={draft.label}
          onChange={(event) => setDraft({ ...draft, label: event.target.value })}
        />
        <Button type="button" onClick={addSlot} className="add-slot"><Plus size={18} /> Add</Button>
      </div>

      <div className="slot-list">
        {slots.length === 0 ? (
          <p className="empty-state">Add at least two proposed times so invitees can vote.</p>
        ) : (
          slots.map((slot, index) => (
            <div className="slot-row" key={`${slot.starts_at}-${slot.ends_at}`}>
              <div>
                <strong>{slot.label || `Option ${index + 1}`}</strong>
                <span>{formatDateRange(slot.starts_at, slot.ends_at)}</span>
              </div>
              <Button type="button" variant="ghost" onClick={() => removeSlot(index)} aria-label="Remove time slot">
                <Trash2 size={17} />
              </Button>
            </div>
          ))
        )}
      </div>
    </section>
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
