import { configureStore } from '@reduxjs/toolkit';
import { authReducer } from '@/features/auth';
import recordsReducer from '@/features/records/recordsSlice';
import datasetsReducer from '@/features/datasets/datasetsSlice';
import modelsReducer from '@/features/models/modelsSlice';
import calibrationReducer from '@/features/calibration/calibrationSlice';
import patientsReducer from '@/features/patients/patientsSlice';
import { notificationsReducer } from '@/features/notifications';

export const store = configureStore({
  reducer: { records: recordsReducer, auth: authReducer, datasets: datasetsReducer, models: modelsReducer, calibration: calibrationReducer, patients: patientsReducer, notifications: notificationsReducer },
});
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
