import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import fetchClient from '../api/fetchClient';
import { logout, setAuthInitialized, setCurrentUser } from '../store/slices/authSlice';
import { clearNotifications, setNotifications } from '../store/slices/notificationsSlice';

export const useAuthLoader = () => {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);

  useEffect(() => {
    let active = true;

    const loadSession = async () => {
      if (!token) {
        dispatch(setAuthInitialized(true));
        dispatch(clearNotifications());
        return;
      }

      try {
        const [meRes, notifRes] = await Promise.all([
          fetchClient.get('/auth/me'),
          fetchClient.get('/notifications')
        ]);
        if (!active) return;
        dispatch(setCurrentUser(meRes.data.data.user));
        dispatch(setNotifications(notifRes.data.data));
      } catch (err) {
        if (!active) return;
        if (err?.response?.status === 401 || err?.response?.status === 403) {
          dispatch(logout());
          dispatch(clearNotifications());
        } else {
          dispatch(setAuthInitialized(true));
        }
      }
    };

    loadSession();

    return () => {
      active = false;
    };
  }, [token, dispatch]);
};
