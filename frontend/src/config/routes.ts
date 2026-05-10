export const routes = {
  home: '/',
  auth: '/auth',
  createEvent: '/events/new',
  voteEvent: '/events/:eventId/vote',
};

export const getEventVoteUrl = (event_id: string) => `/events/${event_id}/vote`;
export const getAbsoluteEventVoteUrl = (event_id: string) => `${window.location.origin}${getEventVoteUrl(event_id)}`;
