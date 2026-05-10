import { useCallback } from 'react';
import { getPollByPublicId } from '../services/pollsService';
import { setCurrentPoll, setPollError, setPollLoading } from '../features/polls/pollsSlice';
import { useAppDispatch, useAppSelector } from '../store/hooks';

export function usePoll() {
  const dispatch = useAppDispatch();
  const { currentPoll, loading, error } = useAppSelector((state) => state.polls);

  const loadPoll = useCallback(
    async (publicId: string) => {
      try {
        dispatch(setPollLoading(true));
        const poll = await getPollByPublicId(publicId);
        dispatch(setCurrentPoll(poll));
      } catch (err) {
        dispatch(setPollError(err instanceof Error ? err.message : 'Could not load poll.'));
      }
    },
    [dispatch]
  );

  return { poll: currentPoll, loading, error, loadPoll };
}
