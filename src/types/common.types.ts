export type EntityId = string;
export type IsoTimestamp = string;

export interface BaseEntity {
  id: EntityId;
  createdAt: IsoTimestamp;
  updatedAt: IsoTimestamp;
}

export interface PageParams {
  page?: number;
  size?: number;
  sort?: string;
}

/**
 * Offset-based pagination response matching backend `PageResponse<T>`.
 */
export interface PageResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
  first: boolean;
  last: boolean;
}

export interface CursorPageParams {
  cursor?: string;
  limit?: number;
}

/**
 * Cursor-based pagination response matching backend `CursorPageResponse<T>`.
 */
export interface CursorPageResponse<T> {
  content: T[];
  nextCursor: string | null;
  hasMore: boolean;
  limit: number;
}

export type MediaKind = 'image' | 'video' | 'audio';
