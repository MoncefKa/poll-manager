import type { EventWithDetails } from '../../types/database';
import type { CommonTimeSlot } from '../../types/ui';
import { formatDateTimeRange } from '../../utils/date';
import { Badge } from '../ui/Badge';

interface AvailabilityGridProps {
  event: EventWithDetails;
  availability: CommonTimeSlot[];
  selectedSlotIds?: string[];
  onToggleSlot?: (slotId: string) => void;
}

export function AvailabilityGrid({ availability, selectedSlotIds = [], onToggleSlot }: AvailabilityGridProps) {
  return (
    <div className="availability-grid">
      {availability.map(({ slot, available_count, total_voters, is_common_for_all }) => {
        const selected = selectedSlotIds.includes(slot.id);
        return (
          <button
            key={slot.id}
            type="button"
            className={`availability-card ${selected ? 'selected' : ''} ${is_common_for_all ? 'common' : ''}`}
            onClick={() => onToggleSlot?.(slot.id)}
          >
            <span className="time-label">{formatDateTimeRange(slot.start_time, slot.end_time)}</span>
            <span className="location-label">Time slot ID: {slot.id}</span>
            <span className="availability-footer">
              <Badge tone={is_common_for_all ? 'success' : 'neutral'}>
                {total_voters === 0 ? 'No votes yet' : `${available_count}/${total_voters} available`}
              </Badge>
              {selected ? <span className="selected-pill">Selected</span> : null}
            </span>
          </button>
        );
      })}
    </div>
  );
}
