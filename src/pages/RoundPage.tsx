import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';

import { useRoundDetailsQuery, useTapMutation } from '../api/hooks';
import { HeaderBar } from '../components/HeaderBar';
import { LoadingScreen } from '../components/LoadingScreen';
import { useAuth } from '../context/useAuth';
import type { RoundDetailsResponse, RoundStatEntry, RoundStatus } from '../types';
import { formatDateTime, formatDuration, getRoundStatus } from '../utils/time';
import guss from '../assets/guss.jpg';

export default function RoundPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();
  const [now, setNow] = useState(() => Date.now());
  const roundQuery = useRoundDetailsQuery(token, id);
  const tapMutation = useTapMutation(token, id);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const details: RoundDetailsResponse | null = roundQuery.data ?? null;

  const status = details
    ? getRoundStatus(details.round.startTime, details.round.endTime, now)
    : null;
  const safeStatus: RoundStatus = status ?? 'cooldown';

  const countdownTarget = useMemo(() => {
    if (!details) {
      return null;
    }
    if (safeStatus === 'active') {
      return new Date(details.round.endTime).getTime();
    }
    if (safeStatus === 'cooldown') {
      return new Date(details.round.startTime).getTime();
    }
    return null;
  }, [details, safeStatus]);

  const countdownValue = countdownTarget ? formatDuration(countdownTarget - now) : null;

  function handleTap() {
    if (!details || safeStatus !== 'active') {
      return;
    }
    tapMutation.mutate();
  }

  function goBack() {
    navigate('/rounds');
  }

  const winner = details?.topStats.at(0) ?? null;
  const errorText = getErrorText(roundQuery.error, tapMutation.error);

  return (
    <div className="page">
      <HeaderBar
        title="Раунд"
        user={user}
        rightSlot={
          <>
            <button type="button" className="ghost-button" onClick={goBack}>
              К списку
            </button>
            <button type="button" className="ghost-button" onClick={logout}>
              Выйти
            </button>
          </>
        }
      />
      {roundQuery.isLoading && <LoadingScreen message="Смотрим, как там гусь..." />}
      {!roundQuery.isLoading && errorText && (
        <div className="error-block">
          <div>{errorText}</div>
          <button type="button" className="ghost-button" onClick={() => window.location.reload()}>
            Обновить страницу
          </button>
        </div>
      )}
      {!roundQuery.isLoading && details && (
        <div className={`round-stage round-stage--${safeStatus}`}>
          <div
            className={`goose-pad ${safeStatus !== 'active' ? 'goose-pad--disabled' : ''}`}
            onClick={handleTap}
            role="button"
            aria-disabled={safeStatus !== 'active' || tapMutation.isPending}>
            <div className="goose-pad__art" aria-hidden>
              <img src={guss} alt="guss" />
            </div>
            <div className="goose-pad__cta">
              {safeStatus === 'active'
                ? tapMutation.isPending
                  ? 'Тапаем...'
                  : 'Тапай по мутировавшему гусю!'
                : 'Гусь ждет следующего раунда'}
            </div>
          </div>
          <div className="round-info">
            <div className="round-info__state">{statusTitle[safeStatus]}</div>
            <div className="round-info__timer">
              {countdownValue
                ? `${
                    safeStatus === 'active' ? 'До конца осталось' : 'До начала раунда'
                  }: ${countdownValue}`
                : 'Без таймера'}
            </div>
            <div className="round-info__score">Мои очки — {details.myStats.score}</div>
            <div className="round-info__taps">Мои тапы — {details.myStats.taps}</div>
            <div className="round-info__window">
              <div>Старт: {formatDateTime(details.round.startTime)}</div>
              <div>Финиш: {formatDateTime(details.round.endTime)}</div>
            </div>
          </div>
        </div>
      )}
      {!roundQuery.isLoading && details && (
        <div className="round-results">
          <div className="round-summary">
            <div>
              <span className="round-summary__label">Всего</span>
              <span className="round-summary__value">{details.round.totalScore}</span>
            </div>
            <div>
              <span className="round-summary__label ellipsis">
                Победитель — {winner ? winner.user.username : '—'}
              </span>
              <span className="round-summary__value">{winner ? winner.score : 0}</span>
            </div>
            <div>
              <span className="round-summary__label">Мои очки</span>
              <span className="round-summary__value">{details.myStats.score}</span>
            </div>
          </div>
          <div className="leaderboard">
            <div className="leaderboard__title">Топ охотников</div>
            {details.topStats.length === 0 && (
              <div className="empty-state">Пока без результатов.</div>
            )}
            {details.topStats.map((entry, index) => (
              <LeaderRow key={entry.user.username + index} entry={entry} position={index + 1} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function LeaderRow({ entry, position }: { entry: RoundStatEntry; position: number }) {
  return (
    <div className="leader-row">
      <div className="leader-row__pos">{position}.</div>
      <div className="leader-row__name ellipsis">{entry.user.username}</div>
      <div className="leader-row__score">{entry.score} очков</div>
      <div className="leader-row__taps">{entry.taps} тап.</div>
    </div>
  );
}

const statusTitle: Record<RoundStatus, string> = {
  active: 'Раунд активен!',
  cooldown: 'Скоро начнем',
  finished: 'Раунд завершен',
};

function getErrorText(...errors: Array<unknown>) {
  const firstError = errors.find(Boolean);
  if (!firstError) {
    return null;
  }
  return firstError instanceof Error ? firstError.message : 'Что-то пошло не так.';
}
