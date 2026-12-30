export type Outcome = 'circulatory' | 'respiratory';
export type DatasetId = 'mimic-iv' | 'eicu' | 'hirid' | 'amsterdamumcdb';
export type ModelId = 'lr' | 'xgb' | 'gru' | 'transformer';
export type RequestStatus = 'idle' | 'loading' | 'succeeded' | 'failed';

export interface User { id: string; name: string; email: string; role: string; }

export interface ObservationRecord {
  id: string; patientId: string; dataset: DatasetId; outcome: Outcome; hour: number;
  hr: number; map: number; spo2: number; rr: number; lactate: number; risk: number;
}

export interface Dataset {
  id: DatasetId; name: string; version: string; origin: string;
  patients: number; features: number; circulatoryRate: number; respiratoryRate: number;
  testN: number; placeholder: boolean;
}
export interface ModelResult {
  modelId: ModelId; outcome: Outcome;
  trainOn: DatasetId;
  testOn: DatasetId; // trainOn === testOn -> внутрибазовая оценка
  auroc: number; auprc: number; ece: number; brier: number;
  ci95: { auroc: [number, number] };
  n: number; placeholder: boolean;
}
export interface CalibrationPoint { predicted: number; observed: number; }
export interface AlarmPoint { threshold: number; alarmsPerPatientDay: number; sensitivity: number; ppv: number; leadTimeHours: number; }
export interface OutcomeCalibration {
  before: { points: CalibrationPoint[]; ece: number; brier: number };
  after: { points: CalibrationPoint[]; ece: number; brier: number };
  alarmCurve: AlarmPoint[]; n: number; placeholder: boolean;
}
export type CalibrationData = Record<Outcome, OutcomeCalibration>;
export interface Patient {
  id: string; label: string; outcome: Outcome; onsetHour: number | null; synthetic: true;
  hours: number[]; hr: number[]; map: number[]; spo2: number[]; rr: number[]; risk: number[];
}
