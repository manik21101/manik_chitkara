import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import fetchClient from '../../api/fetchClient';
import {
  markAllNotificationsReadLocal,
  markNotificationReadLocal
} from '../../store/slices/notificationsSlice';
import { BellIcon } from '../common/Icons';

const NotificationBell = () => {
  const dispatch = useDispatch();
  const { items, unreadCount } = useSelector((state) => state.notifications);
  const user = useSelector((state) => state.auth.user);
  const [open, setOpen] = useState(false);

  const handleMarkRead = async (id) => {
    try {
      await fetchClient.patch(`/notifications/${id}/read`);
      dispatch(markNotificationReadLocal(id));
    } catch (err) {
      // Ignore silent failure
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await fetchClient.patch('/notifications/read-all');
      dispatch(markAllNotificationsReadLocal());
    } catch (err) {
      // Ignore silent failure
    }
  };

  const allLink =
    user?.role === 'candidate'
      ? '/candidate/notifications'
      : user?.role === 'recruiter'
      ? '/recruiter/activity'
      : '/admin/reports';

  return (
    <div className="position-relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="position-relative hs-icon-btn"
        aria-label="Notifications"
      >
        <BellIcon className="icon-size-4" />
        {unreadCount > 0 && (
          <span className="position-absolute notification-count px-1 py-1 font-10 fw-bold rounded-pill bg-danger text-white line-height-tight">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="position-absolute end-0 mt-2 width-80 bg-white rounded-4 shadow-lg border border-secondary-subtle z-index-50 overflow-hidden">
          <div className="px-3 py-3 border-bottom border-light d-flex align-items-center justify-content-between bg-light">
            <span className="small fw-bold text-dark">Notifications</span>
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                className="btn btn-link btn-sm p-0 text-decoration-none fw-semibold text-primary"
              >
                Mark all read
              </button>
            )}
          </div>
          <div className="max-height-72 overflow-y-auto divide-y-border">
            {items.length === 0 ? (
              <p className="p-4 mb-0 small text-secondary text-center">No notifications yet.</p>
            ) : (
              items.slice(0, 8).map((n) => (
                <div
                  key={n._id}
                  onClick={() => !n.isRead && handleMarkRead(n._id)}
                  style={{ cursor: !n.isRead ? 'pointer' : 'default' }}
                  className={`p-3 small transition-colors ${
                    n.isRead ? 'bg-white text-secondary' : 'bg-primary-subtle text-dark fw-medium'
                  }`}
                >
                  <p className="mb-1">{n.message}</p>
                  <p className="font-11 text-secondary mb-0">
                    {new Date(n.createdAt).toLocaleString()}
                  </p>
                </div>
              ))
            )}
          </div>
          <div className="px-3 py-2 border-top border-light bg-light text-center">
            <Link
              to={allLink}
              onClick={() => setOpen(false)}
              className="small fw-semibold text-primary hover-underline"
            >
              View all notifications
            </Link>
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;
