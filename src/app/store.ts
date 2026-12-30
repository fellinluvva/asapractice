import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '@/features/auth';
import { recordsReducer } from '@/features/records';
import { datasetsReducer } from '@/features/datasets';
import { modelsReducer } from '@/features/models';
import { calibrationReducer } from '@/features/calibration';
import { patientsReducer } from '@/features/patients';
import { notificationsReducer } from '@/features/notifications';

export const store = configureStore({
  reducer: { records: recordsReducer, auth: authReducer, datasets: datasetsReducer, models: modelsReducer, calibration: calibrationReducer, patients: patientsReducer, notifications: notificationsReducer },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
