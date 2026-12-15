import { useEffect } from 'react';
import type { RequestStatus } from '@/core/types';

/** Общий хук: один раз запускает начальную загрузку, пока статус idle. */
export function useLoadWhenIdle(status: RequestStatus, load: () => void) {
  useEffect(() => { if (status === 'idle') load(); }, [status, load]);
}
