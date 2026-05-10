import { CalendarCheck, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { finalizeEvent } from '../../features/events/eventsSlice';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import type { EventWithDetails } from '../../types/database';
import type { CommonTimeSlot } from '../../types/ui';
import { formatDateTimeRange } from '../../utils/date';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface FinalizeMeetingModalProps {
  event: EventWithDetails;
  selected: CommonTimeSlot | null;
  open: boolean;
  onClose: () => void;
}

export function FinalizeMeetingModal({ event, selected, open, onClose }: FinalizeMeetingModalProps) {
  const dispatch = useAppDispatch();
  const { status } = useAppSelector((state) => state.events);
  const [localError, setLocalError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [finalMeetingLink, setFinalMeetingLink] = useState<string | null>(null);

  const createMeeting = async () => {
    if (!selected) return;
    setLocalError(null);
    const result = await dispatch(finalizeEvent({
      event_id: event.id,
      payload: { winning_time_slot_id: selected.slot.id },
    }));

    if (finalizeEvent.fulfilled.match(result)) {
      setDone(true);
      setFinalMeetingLink(result.payload.final_meeting_link);
    } else {
      setLocalError(result.error.message ?? 'Failed to create meeting');
    }
  };

  const close = () => {
    setLocalError(null);
    setDone(false);
    setFinalMeetingLink(null);
    onClose();
  };

  const meetingLink = finalMeetingLink ?? event.final_meeting_link;

  return (
    <Modal open={open} title="Create Teams meeting?" onClose={close}>
      {selected ? (
        <div className="meeting-confirmation">
          <div className="meeting-summary">
            <CalendarCheck size={28} />
            <div>
              <strong>{event.title}</strong>
              <span>{formatDateTimeRange(selected.slot.start_time, selected.slot.end_time)}</span>
              <span>Winning time slot: {selected.slot.id}</span>
            </div>
          </div>
          <p className="modal-copy">Everyone is available at this time. The frontend will send <code>winning_time_slot_id</code> to your backend using <code>FinalizeEventPayload</code>.</p>
          {localError ? <div className="alert danger">{localError}</div> : null}
          {done ? (
            <div className="alert success">
              Meeting finalized.
              {meetingLink ? <a href={meetingLink} target="_blank" rel="noreferrer"><ExternalLink size={14} /> Open Teams link</a> : ' Waiting for backend meeting link.'}
            </div>
          ) : null}
          <div className="modal-actions">
            <Button type="button" variant="secondary" onClick={close}>Cancel</Button>
            <Button type="button" onClick={createMeeting} disabled={status === 'loading' || done}>{status === 'loading' ? 'Creating...' : 'Yes, create it'}</Button>
          </div>
        </div>
      ) : null}
    </Modal>
  );
}
