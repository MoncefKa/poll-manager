import { Check, Copy, ExternalLink, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '../ui/Button';

interface Props {
  link: string;
  onClose: () => void;
}

export function InviteModal({ link, onClose }: Props) {
  const [copied, setCopied] = useState(false);

  async function copyLink() {
    await navigator.clipboard.writeText(link);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card invite-modal">
        <button className="icon-close" onClick={onClose} aria-label="Close invite modal"><X size={19} /></button>
        <div className="success-orb"><Check size={32} /></div>
        <p className="eyebrow">Poll created</p>
        <h2>Share this secure poll link</h2>
        <p className="muted">Send this link to your invitees. Logged-in users and external invitees can both vote.</p>
        <div className="copy-box">
          <code>{link}</code>
          <Button type="button" onClick={copyLink}>{copied ? <Check size={16} /> : <Copy size={16} />} {copied ? 'Copied' : 'Copy'}</Button>
        </div>
        <div className="modal-actions">
          <Button variant="secondary" onClick={() => window.open(link, '_blank', 'noopener,noreferrer')}>
            <ExternalLink size={16} /> Open poll
          </Button>
          <Button onClick={onClose}>Done</Button>
        </div>
      </div>
    </div>
  );
}
