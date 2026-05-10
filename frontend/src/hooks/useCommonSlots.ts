import { useMemo } from 'react';
import type { PollResult, PollWithRelations } from '../types';

export function useCommonSlots(poll: PollWithRelations | null) {
  return useMemo(() => {
    if (!poll) return { results: [] as PollResult[], commonSlots: [] as PollResult[], totalVoters: 0, voterNames: [] as string[] };

    const voterMap = new Map<string, string>();
    poll.poll_votes.forEach((vote) => {
      if (!voterMap.has(vote.voter_key)) voterMap.set(vote.voter_key, vote.voter_name);
    });

    const voterNames = Array.from(voterMap.values());
    const totalVoters = voterNames.length;

    const results: PollResult[] = poll.poll_options.map((option) => {
      const availableVotes = poll.poll_votes.filter((vote) => vote.option_id === option.id && vote.available);
      const availableKeys = new Set(availableVotes.map((vote) => vote.voter_key));
      const missingVoters = Array.from(voterMap.entries())
        .filter(([key]) => !availableKeys.has(key))
        .map(([, name]) => name);

      return {
        ...option,
        voteCount: availableVotes.length,
        voters: availableVotes,
        missingVoters,
        isCommon: totalVoters > 0 && availableVotes.length === totalVoters,
      };
    });

    results.sort((a, b) => {
      if (b.voteCount !== a.voteCount) return b.voteCount - a.voteCount;
      return new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime();
    });

    return {
      results,
      commonSlots: results.filter((result) => result.isCommon),
      totalVoters,
      voterNames,
    };
  }, [poll]);
}
