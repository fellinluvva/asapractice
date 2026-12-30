import { memo, type CSSProperties } from 'react';
import { DATASET_LABEL, fmt, pct } from '@/core/labels';
import type { ObservationRecord } from '@/core/types';
import { countRender } from '@/shared/perf';
import { ALARM } from './logic';

interface Props { record: ObservationRecord; selected: boolean; onSelect: (id: string) => void; style?: CSSProperties; }

/** React.memo: строка перерисовывается только при изменении своих пропсов. */
export const RecordRow = memo(function RecordRow({ record: r, selected, onSelect, style }: Props) {
  countRender('RecordRow');
  return (
    <div role="row" style={style} className={`tr${selected ? ' sel' : ''}`} onClick={() => onSelect(r.id)}>
      <span>{r.id}</span><span>{r.patientId}</span><span>{DATASET_LABEL[r.dataset]}</span><span>{r.hour}</span>
      <span>{r.hr}</span><span>{r.map}</span><span>{r.spo2}</span><span>{r.rr}</span><span>{fmt(r.lactate, 1)}</span>
      <span className={r.risk >= ALARM ? 'hi' : ''}>{pct(r.risk)}</span>
    </div>
  );
});
