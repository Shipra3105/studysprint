import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchSessions = createAsyncThunk('sessions/fetch', async () => (await api.get('/sessions/')).data);
export const createSession = createAsyncThunk('sessions/create', async (data) => (await api.post('/sessions/', data)).data);

const sessionsSlice = createSlice({
  name: 'sessions',
  initialState: { items: [], loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSessions.pending, (s) => { s.loading = true; })
      .addCase(fetchSessions.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; })
      .addCase(createSession.fulfilled, (s, a) => { s.items.unshift(a.payload); });
  },
});
export default sessionsSlice.reducer;
