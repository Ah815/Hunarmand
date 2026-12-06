import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as jobsApi from '../../api/jobs';

export const createJobThunk = createAsyncThunk('jobs/create', (payload) => jobsApi.createJob(payload));
export const fetchMyJobs = createAsyncThunk('jobs/fetchMine', (params) => jobsApi.listMyJobs(params));
export const fetchNearbyJobs = createAsyncThunk('jobs/fetchNearby', (params) => jobsApi.listMyJobs(params)); // vendor role: server scopes by role automatically
export const fetchJob = createAsyncThunk('jobs/fetchOne', (id) => jobsApi.getJob(id));
export const fetchQuotesForJob = createAsyncThunk('jobs/fetchQuotes', ({ jobId, sort }) => jobsApi.listQuotes(jobId, { sort }));
export const submitQuoteThunk = createAsyncThunk('jobs/submitQuote', ({ jobId, payload }) => jobsApi.submitQuote(jobId, payload));
export const acceptQuoteThunk = createAsyncThunk('jobs/acceptQuote', (quoteId) => jobsApi.acceptQuote(quoteId));

const slice = createSlice({
  name: 'jobs',
  initialState: { mine: [], nearby: [], current: null, quotes: [], status: 'idle' },
  reducers: {},
  extraReducers: (b) => {
    b.addCase(fetchMyJobs.fulfilled, (s, a) => { s.mine = a.payload.items; })
      .addCase(fetchNearbyJobs.fulfilled, (s, a) => { s.nearby = a.payload.items; })
      .addCase(fetchJob.fulfilled, (s, a) => { s.current = a.payload; })
      .addCase(fetchQuotesForJob.fulfilled, (s, a) => { s.quotes = a.payload; })
      .addCase(createJobThunk.fulfilled, (s, a) => { s.mine.unshift(a.payload); });
  },
});
export const selectMyJobs = (state) => state.jobs.mine;
export const selectNearbyJobs = (state) => state.jobs.nearby;
export const selectCurrentJob = (state) => state.jobs.current;
export const selectJobQuotes = (state) => state.jobs.quotes;
export default slice.reducer;
