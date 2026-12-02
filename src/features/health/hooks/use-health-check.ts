'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/query-keys';
import { healthService } from '../services/health.service';

export function useHealthCheck() {
  return useQuery({
    queryKey: queryKeys.health.status(),
    queryFn: () => healthService.check(),
    retry: false,
    staleTime: 30 * 1000,
  });
}
