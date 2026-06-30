/**
 * Shared application types. Domain types (Task, Goal, User, ...) are added in
 * later phases. Phase 1 keeps a couple of small shared primitives.
 */

export type ApiResult<T> = { data: T } | { error: { detail: string } };

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
