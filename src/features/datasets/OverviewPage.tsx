import type { Dataset, Outcome } from '@/core/types';
import { Card, PlaceholderBadge } from '@/shared/ui';
import { DatasetCard } from './DatasetCard';

/** Presenter: обзор исследования + карточки датасетов (FR-1, FR-2). */
export function OverviewPage({ datasets, outcome }: { datasets: Dataset[]; outcome: Outcome }) {
  return (
    <div className="stack">
      <div className="warn" role="note"><strong>Исследовательский прототип.</strong> Это иллюстрация результатов диссертации, а не медицинское изделие; не предназначено для клинических решений. Реальные записи пациентов в приложении не используются.</div>
      <Card title="Раннее предупреждение острой органной недостаточности в ОРИТ">
        <p>Методы машинного и глубокого обучения для раннего выявления риска острой <b>циркуляторной</b> и <b>дыхательной</b> недостаточности у взрослых пациентов ОРИТ на открытых данных. Акценты: <b>переносимость между базами</b>, <b>калибровка</b> (ECE, Brier) и <b>нагрузка тревогами</b> (alarm burden).</p>
        <p className="muted">Числа на экранах – демонстрационные (placeholder) и подменяются реальными метриками после экспериментов. <PlaceholderBadge /></p>
      </Card>
      <div className="grid4">{datasets.map((d) => <DatasetCard key={d.id} d={d} outcome={outcome} />)}</div>
    </div>
  );
}
