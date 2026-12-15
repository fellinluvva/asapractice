import type { Dataset, Outcome } from '@/core/types';
import { OUTCOME_LABEL, pct } from '@/core/labels';

/** Presenter: карточка одного датасета. */
export function DatasetCard({ d, outcome }: { d: Dataset; outcome: Outcome }) {
  const rate = outcome === 'circulatory' ? d.circulatoryRate : d.respiratoryRate;
  return (
    <article className="card ds">
      <h4>{d.name} <small className="muted">{d.version}</small></h4>
      <p className="muted">{d.origin}</p>
      <dl>
        <div><dt>Пациентов</dt><dd>{d.patients.toLocaleString('ru-RU')}</dd></div>
        <div><dt>Признаков</dt><dd>{d.features}</dd></div>
        <div><dt>{OUTCOME_LABEL[outcome]}, доля</dt><dd>{pct(rate)}</dd></div>
      </dl>
    </article>
  );
}
