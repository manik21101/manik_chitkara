import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  unreadCount: 0,
  loading: false
};

const notificationsSlice = createSlice({
  name: 'notifications',
  initialState,
  reducers: {
    setNotificationsLoading(state, action) {
      state.loading = action.payload;
    },
    setNotifications(state, action) {
      state.items = action.payload.notifications || [];
      state.unreadCount = action.payload.unreadCount || 0;
      state.loading = false;
    },
    prependNotification(state, action) {
      const incoming = action.payload;
      if (!incoming) return;
      const exists = state.items.some((n) => n._id === incoming._id);
      if (!exists) {
        state.items = [incoming, ...state.items];
        if (!incoming.isRead) {
          state.unreadCount += 1;
        }
      }
    },
    markNotificationReadLocal(state, action) {
      const id = action.payload;
      let decremented = false;
      state.items = state.items.map((n) => {
        if (n._id === id && !n.isRead) {
          decremented = true;
          return { ...n, isRead: true };
        }
        return n;
      });
      if (decremented && state.unreadCount > 0) {
        state.unreadCount -= 1;
      }
    },
    markAllNotificationsReadLocal(state) {
      state.items = state.items.map((n) => ({ ...n, isRead: true }));
      state.unreadCount = 0;
    },
    clearNotifications(state) {
      state.items = [];
      state.unreadCount = 0;
    }
  }
});

export const {
  setNotificationsLoading,
  setNotifications,
  prependNotification,
  markNotificationReadLocal,
  markAllNotificationsReadLocal,
  clearNotifications
} = notificationsSlice.actions;

export default notificationsSlice.reducer;
