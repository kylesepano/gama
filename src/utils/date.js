import { formatDistanceToNowStrict, isPast, isToday } from 'date-fns';

export function formatRelativeDate(value) {
  if (!value) return 'No activity yet';
  const date = value.toDate ? value.toDate() : new Date(value);
  return `${formatDistanceToNowStrict(date, { addSuffix: true })}`;
}

export function dueDateState(value) {
  if (!value) return 'none';
  const date = value.toDate ? value.toDate() : new Date(value);
  if (isToday(date)) return 'today';
  return isPast(date) ? 'overdue' : 'upcoming';
}
