import { configureStore } from '@reduxjs/toolkit';
import authReducer from '../features/auth/authSlice';
import subjectsReducer from '../features/subjects/subjectsSlice';
import tasksReducer from '../features/tasks/tasksSlice';
import timerReducer from '../features/timer/timerSlice';
import sessionsReducer from '../features/sessions/sessionsSlice';
import dashboardReducer from '../features/dashboard/dashboardSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    subjects: subjectsReducer,
    tasks: tasksReducer,
    timer: timerReducer,
    sessions: sessionsReducer,
    dashboard: dashboardReducer,
  },
});
