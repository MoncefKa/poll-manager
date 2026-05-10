import { format } from 'date-fns';

export const formatDateTimeRange = (start_time: string, end_time: string) => {
  const start = new Date(start_time);
  const end = new Date(end_time);
  return `${format(start, 'EEE, MMM d · HH:mm')} - ${format(end, 'HH:mm')}`;
};

export const toDateTimeInputValue = (date: Date) => {
  const offset = date.getTimezoneOffset();
  const local = new Date(date.getTime() - offset * 60_000);
  return local.toISOString().slice(0, 16);
};
