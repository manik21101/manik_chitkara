import { createSlice } from '@reduxjs/toolkit';

const initialFilters = {
  search: '',
  location: '',
  jobType: '',
  experience: '',
  minSalary: '',
  maxSalary: '',
  sort: 'recent',
  page: 1,
  limit: 9
};

const initialState = {
  items: [],
  meta: {
    total: 0,
    page: 1,
    limit: 9,
    totalPages: 1
  },
  filters: initialFilters,
  savedJobs: [],
  loading: false,
  error: null
};

const jobsSlice = createSlice({
  name: 'jobs',
  initialState,
  reducers: {
    setJobsLoading(state, action) {
      state.loading = action.payload;
      if (action.payload) state.error = null;
    },
    setJobsError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
    setJobsData(state, action) {
      state.items = action.payload.jobs || [];
      state.meta = action.payload.meta || initialState.meta;
      state.loading = false;
      state.error = null;
    },
    setJobFilters(state, action) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetJobFilters(state) {
      state.filters = initialFilters;
    },
    toggleJobSavedLocal(state, action) {
      const jobId = action.payload;
      state.items = state.items.map((job) =>
        job._id === jobId ? { ...job, isSaved: !job.isSaved } : job
      );
    },
    markJobAppliedLocal(state, action) {
      const jobId = action.payload;
      state.items = state.items.map((job) =>
        job._id === jobId ? { ...job, hasApplied: true } : job
      );
    },
    setSavedJobs(state, action) {
      state.savedJobs = action.payload || [];
    }
  }
});

export const {
  setJobsLoading,
  setJobsError,
  setJobsData,
  setJobFilters,
  resetJobFilters,
  toggleJobSavedLocal,
  markJobAppliedLocal,
  setSavedJobs
} = jobsSlice.actions;

export default jobsSlice.reducer;
