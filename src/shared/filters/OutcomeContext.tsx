import { createContext, useContext, type ReactNode } from 'react';
import type { Outcome } from '@/core/types';
import { useLocalStorage } from '@/shared/hooks/useLocalStorage';

const Ctx = createContext<{ outcome: Outcome; setOutcome: (o: Outcome) => void } | null>(null);

/** Context API: выбранный исход (циркуляторный / дыхательный) – общий фильтр для всех экранов. */
export function OutcomeProvider({ children }: { children: ReactNode }) {
  const [outcome, setOutcome] = useLocalStorage<Outcome>('outcome', 'circulatory');
  return <Ctx.Provider value={{ outcome, setOutcome }}>{children}</Ctx.Provider>;
}
export function useOutcome() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useOutcome нужно вызывать внутри OutcomeProvider');
  return c;
}
