import { useEffect, useState } from 'react';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import NotificationsPage from '../shared/NotificationsPage';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';

const RecruiterActivityPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      setLoading(true);
      try {
        const res = await fetchClient.get('/analytics/activity');
        setLogs(res.data.data.logs || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  return (
    <div className="stack-8">
      <NotificationsPage />

      <Card title="Recent Recruiter Activity History">
        {loading ? (
          <LoadingSpinner label="Loading activity logs..." />
        ) : error ? (
          <ErrorBanner message={error} />
        ) : logs.length === 0 ? (
          <p className="small text-secondary">No activity recorded yet.</p>
        ) : (
          <div className="divide-y-border  small">
            {logs.map((log) => (
              <div key={log._id} className="py-2 d-flex flex-wrap align-items-center justify-content-between gap-2">
                <div>
                  <span className="fw-semibold text-dark">{log.action}</span>
                  <span className="text-secondary"> — {log.details || log.entityType}</span>
                </div>
                <span className="small text-secondary">
                  {new Date(log.timestamp).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
};

export default RecruiterActivityPage;
