import { Profiler, type ReactNode } from 'react';

/** Лёгкое инструментирование для замеров: время коммитов (React Profiler API) и счётчики рендеров. */
export interface Perf { renders: Record<string, number>; commits: { id: string; phase: string; actual: number; at: number }[]; }
export const perf: Perf = { renders: {}, commits: [] };
if (typeof window !== 'undefined') (window as unknown as { __perf: Perf }).__perf = perf;

export const countRender = (name: string) => { perf.renders[name] = (perf.renders[name] ?? 0) + 1; };

export const Measured = ({ id, children }: { id: string; children: ReactNode }) => (
  <Profiler id={id} onRender={(pid, phase, actual, _base, _start, at) => { perf.commits.push({ id: pid, phase, actual, at }); }}>{children}</Profiler>
);
