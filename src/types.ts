import type {
  GetApiV1AuthMe200,
  GetApiV1Rounds200,
  GetApiV1Rounds200DataItem,
  GetApiV1Rounds200Pagination,
  GetApiV1RoundsId200,
  GetApiV1RoundsId200TopStatsItem,
  PostApiV1AuthLogin200,
  PostApiV1RoundsIdTap200,
} from './generated/model';

export type AuthUser = GetApiV1AuthMe200;
export type UserRole = AuthUser['role'];
export type LoginResponse = PostApiV1AuthLogin200;

export type RoundSummary = GetApiV1Rounds200DataItem;
export type PaginationMeta = GetApiV1Rounds200Pagination;
export type RoundListResponse = GetApiV1Rounds200;

export type RoundDetailsResponse = GetApiV1RoundsId200;
export type RoundStatEntry = GetApiV1RoundsId200TopStatsItem;
export type TapResponse = PostApiV1RoundsIdTap200;

export type RoundStatus = 'cooldown' | 'active' | 'finished';

