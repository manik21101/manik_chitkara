import { createSlice } from '@reduxjs/toolkit';

const storedToken = localStorage.getItem('hiresphere_token');
const storedUser = localStorage.getItem('hiresphere_user');

const initialState = {
  token: storedToken || null,
  user: storedUser ? JSON.parse(storedUser) : null,
  loading: false,
  initialized: !storedToken,
  error: null
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setAuthLoading(state, action) {
      state.loading = action.payload;
      if (action.payload) state.error = null;
    },
    setAuthError(state, action) {
      state.error = action.payload;
      state.loading = false;
    },
    setCredentials(state, action) {
      const { token, user } = action.payload;
      state.token = token;
      state.user = user;
      state.loading = false;
      state.initialized = true;
      state.error = null;
      if (token) localStorage.setItem('hiresphere_token', token);
      if (user) localStorage.setItem('hiresphere_user', JSON.stringify(user));
    },
    setCurrentUser(state, action) {
      state.user = action.payload;
      state.loading = false;
      state.initialized = true;
      if (action.payload) {
        localStorage.setItem('hiresphere_user', JSON.stringify(action.payload));
      }
    },
    setAuthInitialized(state, action) {
      state.initialized = action.payload;
      state.loading = false;
    },
    logout(state) {
      state.token = null;
      state.user = null;
      state.loading = false;
      state.initialized = true;
      state.error = null;
      localStorage.removeItem('hiresphere_token');
      localStorage.removeItem('hiresphere_user');
    }
  }
});

export const {
  setAuthLoading,
  setAuthError,
  setCredentials,
  setCurrentUser,
  setAuthInitialized,
  logout
} = authSlice.actions;

export default authSlice.reducer;
