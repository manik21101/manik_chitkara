import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  myApplications: [],
  jobApplications: [],
  loading: false,
  error: null
};

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    setApplicationsLoading(state, action) {
      state.loading = action.payload;
      if (action.payload) state.error = null;
    },
    setApplicationsError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
    setMyApplications(state, action) {
      state.myApplications = action.payload || [];
      state.loading = false;
    },
    setJobApplications(state, action) {
      state.jobApplications = action.payload || [];
      state.loading = false;
    },
    updateApplicationStatusLocal(state, action) {
      const { applicationId, status } = action.payload;
      state.jobApplications = state.jobApplications.map((app) =>
        app._id === applicationId ? { ...app, status } : app
      );
    }
  }
});

export const {
  setApplicationsLoading,
  setApplicationsError,
  setMyApplications,
  setJobApplications,
  updateApplicationStatusLocal
} = applicationsSlice.actions;

export default applicationsSlice.reducer;
