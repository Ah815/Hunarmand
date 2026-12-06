import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import * as vendorsApi from '../../api/vendors';

export const searchVendorsThunk = createAsyncThunk('vendorSearch/search', (params) => vendorsApi.searchVendors(params));
export const fetchCategories = createAsyncThunk('vendorSearch/categories', () => vendorsApi.listCategories());

const slice = createSlice({
  name: 'vendorSearch',
  initialState: { results: [], meta: null, categories: [], filters: { sort: 'distance' }, status: 'idle' },
  reducers: { setFilters: (state, action) => { state.filters = { ...state.filters, ...action.payload }; } },
  extraReducers: (b) => {
    b.addCase(searchVendorsThunk.pending, (s) => { s.status = 'loading'; })
      .addCase(searchVendorsThunk.fulfilled, (s, a) => { s.status = 'ready'; s.results = a.payload.items; s.meta = a.payload.meta; })
      .addCase(searchVendorsThunk.rejected, (s) => { s.status = 'error'; })
      .addCase(fetchCategories.fulfilled, (s, a) => { s.categories = a.payload; });
  },
});
export const { setFilters } = slice.actions;
export const selectVendorResults = (state) => state.vendorSearch.results;
export const selectCategories = (state) => state.vendorSearch.categories;
export const selectVendorSearchFilters = (state) => state.vendorSearch.filters;
export default slice.reducer;
