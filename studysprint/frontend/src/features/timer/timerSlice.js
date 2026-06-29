import { createSlice } from '@reduxjs/toolkit';

const DEFAULT_DURATION = 25 * 60; // 25 minutes in seconds

const timerSlice = createSlice({
  name: 'timer',
  initialState: {
    duration: DEFAULT_DURATION,
    remaining: DEFAULT_DURATION,
    isRunning: false,
    selectedTask: null,
    sessionType: 'focus', // 'focus' | 'break'
    completedSessions: 0,
  },
  reducers: {
    start(state) { state.isRunning = true; },
    pause(state) { state.isRunning = false; },
    reset(state) { state.isRunning = false; state.remaining = state.duration; },
    tick(state) { if (state.remaining > 0) state.remaining -= 1; },
    setDuration(state, action) {
      state.duration = action.payload;
      state.remaining = action.payload;
      state.isRunning = false;
    },
    setSelectedTask(state, action) { state.selectedTask = action.payload; },
    sessionComplete(state) {
      state.isRunning = false;
      state.completedSessions += 1;
      state.remaining = state.duration;
    },
  },
});
export const { start, pause, reset, tick, setDuration, setSelectedTask, sessionComplete } = timerSlice.actions;
export default timerSlice.reducer;
