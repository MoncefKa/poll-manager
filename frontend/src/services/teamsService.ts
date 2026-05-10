import type { TeamsMeetingPayload, TeamsMeetingResponse } from '../types';

export async function createTeamsMeeting(payload: TeamsMeetingPayload): Promise<TeamsMeetingResponse> {
  const endpoint = import.meta.env.VITE_TEAMS_CREATE_MEETING_ENDPOINT as string | undefined;

  if (!endpoint) {
    window.open('https://teams.microsoft.com/', '_blank', 'noopener,noreferrer');
    return {
      joinUrl: 'https://teams.microsoft.com/',
      note: 'No Microsoft Graph backend endpoint is configured yet. Teams was opened so you can create the meeting manually for the selected time.',
    };
  }

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || 'Could not create Teams meeting.');
  }

  const data = (await response.json()) as { joinUrl?: string; note?: string };

  if (!data.joinUrl) {
    throw new Error('The Teams endpoint did not return a joinUrl.');
  }

  return {
    joinUrl: data.joinUrl,
    note: data.note || 'Teams meeting created successfully.',
  };
}
