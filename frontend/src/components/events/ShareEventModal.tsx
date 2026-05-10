import { Check, Copy, ExternalLink } from 'lucide-react';
import { useState } from 'react';
import { getAbsoluteEventVoteUrl } from '../../config/routes';
import type { EventWithDetails } from '../../types/database';
import { Button } from '../ui/Button';
import { Modal } from '../ui/Modal';

interface ShareEventModalProps {
  event: EventWithDetails | null;
  open: boolean;
  onClose: () => void;
}

export function ShareEventModal({ event, open, onClose }: ShareEventModalProps) {
  const [copied, setCopied] = useState(false);
  if (!event) return null;

  const shareUrl = getAbsoluteEventVoteUrl(event.id);

  const copy = async () => {
    await navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <Modal open={open} title="Poll created" onClose={onClose}>
      <div className="success-illustration"><Check size={30} /></div>
      <p className="modal-copy">Your meeting poll is ready. Share this link with users so they can vote.</p>
      <div className="share-box">
        <input value={shareUrl} readOnly />
        <Button type="button" variant="secondary" onClick={copy}>{copied ? 'Copied' : <><Copy size={16} /> Copy</>}</Button>
      </div>
      <div className="modal-actions">
        <Button type="button" variant="secondary" onClick={() => window.open(shareUrl, '_blank')}><ExternalLink size={16} /> Open poll</Button>
        <Button type="button" onClick={onClose}>Done</Button>
      </div>
    </Modal>
  );
}
