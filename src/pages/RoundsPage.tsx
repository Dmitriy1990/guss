import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';

import { useCreateRoundMutation, useRoundsQuery } from '../api/hooks';
import { HeaderBar } from '../components/HeaderBar';
import { LoadingScreen } from '../components/LoadingScreen';
import { RoundCard } from '../components/RoundCard';
import { useAuth } from '../context/useAuth';
import { getRoundStatus } from '../utils/time';

export default function RoundsPage() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();
  const roundsQuery = useRoundsQuery(token);
  const createRound = useCreateRoundMutation(token);

  const rounds = roundsQuery.data?.data ?? [];

  const orderedRounds = useMemo(
    () =>
      [...rounds].sort((a, b) => {
        const statusOrder =
          statusPriority(getRoundStatus(a.startTime, a.endTime)) -
          statusPriority(getRoundStatus(b.startTime, b.endTime));
        if (statusOrder !== 0) {
          return statusOrder;
        }
        return new Date(b.startTime).getTime() - new Date(a.startTime).getTime();
      }),
    [rounds],
  );

  const canCreateRounds = user?.role === 'ADMIN';

  function handleCreateRound() {
    createRound.mutate(undefined, {
      onSuccess: (nextRound) => {
        if (nextRound?.id) {
          navigate(`/rounds/${nextRound.id}`);
        }
      },
    });
  }

  const error =
    (roundsQuery.error && toErrorMessage(roundsQuery.error)) ||
    (createRound.error && toErrorMessage(createRound.error));

  if (roundsQuery.isLoading) {
    return (
      <div className="page">
        <HeaderBar
          title="Список раундов"
          user={user}
          rightSlot={
            <button type="button" className="ghost-button" onClick={logout}>
              Выйти
            </button>
          }
        />
        <LoadingScreen message="Загружаем раунды..." />
      </div>
    );
  }

  return (
    <div className="page">
      <HeaderBar
        title="Список раундов"
        user={user}
        rightSlot={
          <button type="button" className="ghost-button" onClick={logout}>
            Выйти
          </button>
        }
      />
      {canCreateRounds && (
        <button
          type="button"
          className="primary-button round-create-button"
          onClick={handleCreateRound}
          disabled={createRound.isPending}
        >
          {createRound.isPending ? 'Создаем…' : 'Создать раунд'}
        </button>
      )}
      {error && <div className="form-error">{error}</div>}
      <div className="rounds-list">
        {orderedRounds.length === 0 && (
          <div className="empty-state">Пока нет запланированных раундов.</div>
        )}
        {orderedRounds.map((round) => (
          <RoundCard
            key={round.id}
            round={round}
            status={getRoundStatus(round.startTime, round.endTime)}
          />
        ))}
      </div>
    </div>
  );
}

function statusPriority(status: ReturnType<typeof getRoundStatus>) {
  switch (status) {
    case 'active':
      return 0;
    case 'cooldown':
      return 1;
    default:
      return 2;
  }
}

function toErrorMessage(err: unknown) {
  return err instanceof Error ? err.message : 'Неизвестная ошибка.';
}

