import { useDispatch, useSelector } from 'react-redux';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import {
  markAllNotificationsReadLocal,
  markNotificationReadLocal
} from '../../store/slices/notificationsSlice';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';

const NotificationsPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { items, unreadCount } = useSelector((state) => state.notifications);

  const handleMarkRead = async (id) => {
    try {
      await fetchClient.patch(`/notifications/${id}/read`);
      dispatch(markNotificationReadLocal(id));
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleMarkAll = async () => {
    try {
      await fetchClient.patch('/notifications/read-all');
      dispatch(markAllNotificationsReadLocal());
      showToast('All notifications marked as read.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="stack-6">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="fs-3 fw-bold text-dark">Notifications</h1>
          <p className="small text-secondary">{unreadCount} unread updates</p>
        </div>
        {unreadCount > 0 && (
          <Button variant="secondary" onClick={handleMarkAll}>
            Mark All as Read
          </Button>
        )}
      </div>

      <Card>
        {items.length === 0 ? (
          <p className="small text-secondary text-center py-4">You have no notifications yet.</p>
        ) : (
          <div className="divide-y-border ">
            {items.map((n) => (
              <div
                key={n._id}
                className={`py-3 px-3 d-flex flex-wrap align-items-center justify-content-between gap-3 rounded-3 ${
                  n.isRead ? '' : 'bg-primary-subtle'
                }`}
              >
                <div className="stack-1">
                  <div className="d-flex align-items-center gap-2">
                    <Badge variant={n.isRead ? 'neutral' : 'info'}>{n.type}</Badge>
                    <span className="small text-secondary">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="small text-dark">{n.message}</p>
                </div>
                {!n.isRead && (
                  <Button variant="secondary" size="sm" onClick={() => handleMarkRead(n._id)}>
                    Mark Read
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default NotificationsPage;
