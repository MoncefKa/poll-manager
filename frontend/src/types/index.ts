export type PollStatus = 'active' | 'closed';

export interface Poll {
  id: string;
  public_id: string;
  owner_id: string;
  title: string;
  description: string | null;
  location: string | null;
  status: PollStatus;
  selected_option_id: string | null;
  teams_join_url: string | null;
  created_at: string;
}

export interface PollOption {
  id: string;
  poll_id: string;
  starts_at: string;
  ends_at: string;
  label: string | null;
  created_at: string;
}

export interface PollVote {
  id: string;
  poll_id: string;
  option_id: string;
  voter_id: string | null;
  voter_name: string;
  voter_email: string | null;
  voter_key: string;
  available: boolean;
  created_at: string;
}

export interface PollWithRelations extends Poll {
  poll_options: PollOption[];
  poll_votes: PollVote[];
}

export interface PollResult extends PollOption {
  voteCount: number;
  voters: PollVote[];
  missingVoters: string[];
  isCommon: boolean;
}

export interface CreatePollInput {
  title: string;
  description?: string;
  location?: string;
  options: Array<{
    starts_at: string;
    ends_at: string;
    label?: string;
  }>;
}

export interface VoteInput {
  pollId: string;
  voterId?: string | null;
  voterName: string;
  voterEmail?: string | null;
  voterKey: string;
  allOptionIds: string[];
  selectedOptionIds: string[];
}

export interface TeamsMeetingPayload {
  title: string;
  startsAt: string;
  endsAt: string;
  location?: string | null;
  pollPublicId: string;
}

export interface TeamsMeetingResponse {
  joinUrl: string;
  note: string;
}
