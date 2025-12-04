import type { RoundStatus } from '../types';

const dateFormatter = new Intl.DateTimeFormat('ru-RU', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  second: '2-digit',
});

export function formatDateTime(dateIso: string) {
  return dateFormatter.format(new Date(dateIso));
}

export function getRoundStatus(
  startIso: string,
  endIso: string,
  now: number = Date.now(),
): RoundStatus {
  const start = new Date(startIso).getTime();
  const end = new Date(endIso).getTime();
  if (now < start) {
    return 'cooldown';
  }
  if (now <= end) {
    return 'active';
  }
  return 'finished';
}

export function formatDuration(ms: number) {
  if (ms <= 0) {
    return '00:00';
  }

  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const hh = hours > 0 ? String(hours).padStart(2, '0') + ':' : '';
  const mm = String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');

  return `${hh}${mm}:${ss}`;
}

