import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchTasks = createAsyncThunk('tasks/fetch', async (params = {}) => {
  const { data } = await api.get('/tasks/', { params });
  return data;
});
export const createTask = createAsyncThunk('tasks/create', async (data) => (await api.post('/tasks/', data)).data);
export const updateTask = createAsyncThunk('tasks/update', async ({ id, ...data }) => (await api.patch(`/tasks/${id}/`, data)).data);
export const deleteTask = createAsyncThunk('tasks/delete', async (id) => { await api.delete(`/tasks/${id}/`); return id; });
export const toggleTask = createAsyncThunk('tasks/toggle', async ({ id, completed }) => (await api.patch(`/tasks/${id}/`, { completed })).data);

const tasksSlice = createSlice({
  name: 'tasks',
  initialState: { items: [], loading: false, filters: { subject: '', priority: '', completed: '', due_date: '' } },
  reducers: {
    setFilters(state, action) { state.filters = { ...state.filters, ...action.payload }; },
    clearFilters(state) { state.filters = { subject: '', priority: '', completed: '', due_date: '' }; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTasks.pending, (s) => { s.loading = true; })
      .addCase(fetchTasks.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; })
      .addCase(fetchTasks.rejected, (s) => { s.loading = false; })
      .addCase(createTask.fulfilled, (s, a) => { s.items.unshift(a.payload); })
      .addCase(updateTask.fulfilled, (s, a) => { const i = s.items.findIndex(x => x.id === a.payload.id); if (i >= 0) s.items[i] = a.payload; })
      .addCase(toggleTask.fulfilled, (s, a) => { const i = s.items.findIndex(x => x.id === a.payload.id); if (i >= 0) s.items[i] = a.payload; })
      .addCase(deleteTask.fulfilled, (s, a) => { s.items = s.items.filter(x => x.id !== a.payload); });
  },
});
export const { setFilters, clearFilters } = tasksSlice.actions;
export default tasksSlice.reducer;
