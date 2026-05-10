import { Sparkles, UsersRound } from 'lucide-react';
import type { CommonTimeSlot } from '../../types/ui';
import { formatDateTimeRange } from '../../utils/date';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface CommonTimeCardProps {
  availability: CommonTimeSlot[];
  onFinalizeMeeting: (slot: CommonTimeSlot) => void;
}

export function CommonTimeCard({ availability, onFinalizeMeeting }: CommonTimeCardProps) {
  const commonSlots = availability.filter((item) => item.is_common_for_all);
  const bestSlot = availability[0];

  return (
    <Card className="common-card">
      <div className="common-card-header">
        <span className="common-icon"><Sparkles size={20} /></span>
        <div>
          <span className="eyebrow">Common availability</span>
          <h2>{commonSlots.length > 0 ? 'Everyone shares a time' : 'Waiting for full agreement'}</h2>
        </div>
      </div>

      {commonSlots.length > 0 ? (
        <div className="common-list">
          {commonSlots.map((item) => (
            <div className="common-row" key={item.slot.id}>
              <div>
                <strong>{formatDateTimeRange(item.slot.start_time, item.slot.end_time)}</strong>
                <span><UsersRound size={14} /> {item.available_voters.join(', ')}</span>
              </div>
              <Button type="button" onClick={() => onFinalizeMeeting(item)}>Create Teams meeting</Button>
            </div>
          ))}
        </div>
      ) : bestSlot ? (
        <p className="muted">Best current option: {formatDateTimeRange(bestSlot.slot.start_time, bestSlot.slot.end_time)} with {bestSlot.available_count}/{bestSlot.total_voters} voters available.</p>
      ) : (
        <p className="muted">No proposed times are available yet.</p>
      )}
    </Card>
  );
}
