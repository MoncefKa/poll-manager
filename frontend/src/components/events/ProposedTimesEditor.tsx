import { CalendarPlus, Trash2 } from 'lucide-react';
import type { TimeSlotDraft } from '../../types/ui';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

interface ProposedTimesEditorProps {
  time_slots: TimeSlotDraft[];
  onAdd: () => void;
  onRemove: (index: number) => void;
  onChange: (index: number, field: keyof TimeSlotDraft, value: string) => void;
}

export function ProposedTimesEditor({ time_slots, onAdd, onRemove, onChange }: ProposedTimesEditorProps) {
  return (
    <div className="editor-block">
      <div className="editor-title">
        <div>
          <h3>Proposed times</h3>
          <p>Add the meeting time options people can vote on.</p>
        </div>
        <Button type="button" variant="secondary" onClick={onAdd}><CalendarPlus size={16} /> Add time</Button>
      </div>

      <div className="stack">
        {time_slots.map((slot, index) => (
          <div className="slot-row" key={index}>
            <Input label="Start time" type="datetime-local" value={slot.start_time} onChange={(event) => onChange(index, 'start_time', event.target.value)} />
            <Input label="End time" type="datetime-local" value={slot.end_time} onChange={(event) => onChange(index, 'end_time', event.target.value)} />
            <Button type="button" variant="ghost" className="row-action" onClick={() => onRemove(index)} disabled={time_slots.length === 1}>
              <Trash2 size={16} />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
