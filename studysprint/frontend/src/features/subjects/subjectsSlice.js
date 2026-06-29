import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchSubjects = createAsyncThunk('subjects/fetch', async () => (await api.get('/subjects/')).data);
export const createSubject = createAsyncThunk('subjects/create', async (data) => (await api.post('/subjects/', data)).data);
export const updateSubject = createAsyncThunk('subjects/update', async ({ id, ...data }) => (await api.patch(`/subjects/${id}/`, data)).data);
export const deleteSubject = createAsyncThunk('subjects/delete', async (id) => { await api.delete(`/subjects/${id}/`); return id; });

const subjectsSlice = createSlice({
  name: 'subjects',
  initialState: { items: [], loading: false, error: null },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubjects.pending, (s) => { s.loading = true; })
      .addCase(fetchSubjects.fulfilled, (s, a) => { s.loading = false; s.items = a.payload; })
      .addCase(fetchSubjects.rejected, (s) => { s.loading = false; })
      .addCase(createSubject.fulfilled, (s, a) => { s.items.push(a.payload); })
      .addCase(updateSubject.fulfilled, (s, a) => { const i = s.items.findIndex(x => x.id === a.payload.id); if (i >= 0) s.items[i] = a.payload; })
      .addCase(deleteSubject.fulfilled, (s, a) => { s.items = s.items.filter(x => x.id !== a.payload); });
  },
});
export default subjectsSlice.reducer;
