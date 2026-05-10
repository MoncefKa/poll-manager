import { CheckCircle2, Users } from 'lucide-react';
import type { PollResult } from '../../types';

interface Props {
  results: PollResult[];
  totalVoters: number;
}

export function AvailabilityGrid({ results, totalVoters }: Props) {
  if (results.length === 0) return null;

  return (
    <section className="panel">
      <div className="section-title">
        <div>
          <p className="eyebrow">Results</p>
          <h2>Common availability</h2>
        </div>
        <span className="chip"><Users size={15} /> {totalVoters} voters</span>
      </div>

      <div className="availability-grid">
        {results.map((result) => (
          <article className={`availability-card ${result.isCommon ? 'common' : ''}`} key={result.id}>
            <div className="availability-top">
              <div>
                <strong>{result.label || formatDay(result.starts_at)}</strong>
                <span>{formatDateRange(result.starts_at, result.ends_at)}</span>
              </div>
              {result.isCommon ? <span className="common-badge"><CheckCircle2 size={15} /> Common</span> : null}
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${totalVoters ? (result.voteCount / totalVoters) * 100 : 0}%` }} />
            </div>
            <p className="vote-line">{result.voteCount}/{totalVoters} available</p>
            <div className="voter-pills">
              {result.voters.length ? result.voters.map((vote) => <span key={vote.id}>{vote.voter_name}</span>) : <span>No votes yet</span>}
            </div>
            {!result.isCommon && result.missingVoters.length > 0 ? (
              <small className="missing">Waiting on: {result.missingVoters.join(', ')}</small>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

function formatDay(date: string) {
  return new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'short', day: 'numeric' }).format(new Date(date));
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
