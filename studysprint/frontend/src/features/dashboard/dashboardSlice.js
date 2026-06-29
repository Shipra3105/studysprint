import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchDashboard = createAsyncThunk('dashboard/fetch', async () => (await api.get('/dashboard/')).data);

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: { stats: null, loading: false },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchDashboard.pending, (s) => { s.loading = true; })
      .addCase(fetchDashboard.fulfilled, (s, a) => { s.loading = false; s.stats = a.payload; });
  },
});
export default dashboardSlice.reducer;
