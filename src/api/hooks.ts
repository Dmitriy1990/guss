import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

import {
  getApiV1Rounds,
  getApiV1RoundsId,
  postApiV1Rounds,
  postApiV1RoundsIdTap,
} from '../generated/gussApi';
import type { GetApiV1Rounds200, GetApiV1RoundsId200 } from '../generated/model';
import { withAuth } from './requestOptions';

const queryKeys = {
  rounds: ['rounds'] as const,
  round: (id: string) => ['round', id] as const,
};

export function useRoundsQuery(token: string | null) {
  return useQuery<GetApiV1Rounds200>({
    queryKey: queryKeys.rounds,
    queryFn: () => getApiV1Rounds(undefined, withAuth(token)),
    enabled: Boolean(token),
    staleTime: 10_000,
    refetchInterval: 30_000,
  });
}

export function useRoundDetailsQuery(token: string | null, id?: string) {
  return useQuery<GetApiV1RoundsId200>({
    queryKey: id ? queryKeys.round(id) : ['round', 'unknown'],
    queryFn: () => getApiV1RoundsId(id!, withAuth(token)),
    enabled: Boolean(token && id),
    refetchInterval: 5_000,
  });
}

export function useCreateRoundMutation(token: string | null) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => postApiV1Rounds(withAuth(token)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.rounds });
    },
  });
}

export function useTapMutation(token: string | null, id?: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => {
      if (!id) {
        throw new Error('Не указан идентификатор раунда.');
      }
      return postApiV1RoundsIdTap(id, withAuth(token));
    },
    onSuccess: () => {
      if (id) {
        queryClient.invalidateQueries({ queryKey: queryKeys.round(id) });
      }
      queryClient.invalidateQueries({ queryKey: queryKeys.rounds });
    },
  });
}

export const roundsQueryKeys = queryKeys;

