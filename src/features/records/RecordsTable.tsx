import { memo } from 'react';
import { FixedSizeList, type ListChildComponentProps } from 'react-window';
import type { ObservationRecord } from '@/core/types';
import { RecordRow } from './RecordRow';

export const ROW_HEIGHT = 32;
interface Data { rows: ObservationRecord[]; selected: string | null; onSelect: (id: string) => void; }

const Item = ({ index, style, data }: ListChildComponentProps<Data>) => {
  const r = data.rows[index];
  return <RecordRow record={r} selected={r.id === data.selected} onSelect={data.onSelect} style={style} />;
};

/** Виртуализация: в DOM только видимые строки (+ overscan). */
export const RecordsTable = memo(function RecordsTable({ rows, selected, onSelect }: Data) {
  return (
    <FixedSizeList<Data> height={520} width="100%" itemCount={rows.length} itemSize={ROW_HEIGHT} overscanCount={5}
      itemData={{ rows, selected, onSelect }} itemKey={(i, d) => d.rows[i].id}>
      {Item}
    </FixedSizeList>
  );
});
