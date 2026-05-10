import { supabase } from '../lib/supabaseClient';
import type { CreatePollInput, Poll, PollWithRelations, VoteInput } from '../types';

const pollSelect = `
  *,
  poll_options (*),
  poll_votes (*)
`;

export async function createPoll(input: CreatePollInput, ownerId: string): Promise<PollWithRelations> {
  const { data: poll, error: pollError } = await supabase
    .from('polls')
    .insert({
      owner_id: ownerId,
      title: input.title,
      description: input.description || null,
      location: input.location || null,
      status: 'active',
    })
    .select('*')
    .single<Poll>();

  if (pollError || !poll) throw new Error(pollError?.message || 'Could not create poll.');

  const optionsPayload = input.options.map((option) => ({
    poll_id: poll.id,
    starts_at: option.starts_at,
    ends_at: option.ends_at,
    label: option.label || null,
  }));

  const { error: optionsError } = await supabase.from('poll_options').insert(optionsPayload);
  if (optionsError) throw new Error(optionsError.message);

  return getPollByPublicId(poll.public_id);
}

export async function getPollByPublicId(publicId: string): Promise<PollWithRelations> {
  const { data, error } = await supabase
    .from('polls')
    .select(pollSelect)
    .eq('public_id', publicId)
    .single<PollWithRelations>();

  if (error || !data) throw new Error(error?.message || 'Poll not found.');

  return {
    ...data,
    poll_options: [...(data.poll_options ?? [])].sort(
      (a, b) => new Date(a.starts_at).getTime() - new Date(b.starts_at).getTime()
    ),
    poll_votes: data.poll_votes ?? [],
  };
}

export async function listMyPolls(ownerId: string): Promise<Poll[]> {
  const { data, error } = await supabase
    .from('polls')
    .select('*')
    .eq('owner_id', ownerId)
    .order('created_at', { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}

export async function submitVote(input: VoteInput): Promise<void> {
  const voteRows = input.allOptionIds.map((optionId) => ({
    poll_id: input.pollId,
    option_id: optionId,
    voter_id: input.voterId ?? null,
    voter_name: input.voterName,
    voter_email: input.voterEmail ?? null,
    voter_key: input.voterKey,
    available: input.selectedOptionIds.includes(optionId),
  }));

  const { error } = await supabase
    .from('poll_votes')
    .upsert(voteRows, { onConflict: 'poll_id,option_id,voter_key' });

  if (error) throw new Error(error.message);
}

export async function saveTeamsMeeting(
  pollId: string,
  selectedOptionId: string,
  joinUrl: string
): Promise<void> {
  const { error } = await supabase
    .from('polls')
    .update({ selected_option_id: selectedOptionId, teams_join_url: joinUrl, status: 'closed' })
    .eq('id', pollId);

  if (error) throw new Error(error.message);
}
