import { Link } from 'react-router-dom';

import type { RoundStatus, RoundSummary } from '../types';
import { formatDateTime } from '../utils/time';

interface RoundCardProps {
  round: RoundSummary;
  status: RoundStatus;
}

export function RoundCard({ round, status }: RoundCardProps) {
  const statusLabel = statusLabelMap[status];

  return (
    <Link className="round-card" to={`/rounds/${round.id}`}>
      <div className="round-card__id">
        <span className="round-card__dot" aria-hidden />
        <span>Round ID: {round.id}</span>
      </div>
      <div className="round-card__timestamps">
        <div>Start: {formatDateTime(round.startTime)}</div>
        <div>End:&nbsp;&nbsp;{formatDateTime(round.endTime)}</div>
      </div>
      <div className="round-card__divider" />
      <div className={`round-card__status round-card__status--${status}`}>
        Статус: {statusLabel}
      </div>
    </Link>
  );
}

const statusLabelMap: Record<RoundStatus, string> = {
  active: 'Активен',
  cooldown: 'Ожидает старта',
  finished: 'Завершен',
};

