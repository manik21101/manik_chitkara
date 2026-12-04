import { useCallback, useEffect, useState } from 'react';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';

const AdminReportsLogsPage = () => {
  const { showToast } = useToast();
  const [reports, setReports] = useState([]);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [repRes, logRes] = await Promise.all([
        fetchClient.get('/admin/reports'),
        fetchClient.get('/admin/activity-logs')
      ]);
      setReports(repRes.data.data.reports || []);
      setLogs(logRes.data.data.logs || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpdateReport = async (id, status) => {
    try {
      await fetchClient.patch(`/admin/reports/${id}`, { status });
      showToast(`Report marked as ${status}.`, 'success');
      fetchData();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading reports and activity logs..." />;
  if (error) return <ErrorBanner message={error} onRetry={fetchData} />;

  return (
    <div className="stack-6 admin-reports-page">
      <h1 className="fs-3 fw-bold text-dark">Reports &amp; Platform Activity Logs</h1>

      <Card className="reports-card" title={`Reported Jobs & Users (${reports.length})`}>
        {reports.length === 0 ? (
          <p className="empty-report-state small text-secondary">No reports have been submitted yet.</p>
        ) : (
          <div className="divide-y-border ">
            {reports.map((rep) => (
              <div key={rep._id} className="py-3 d-flex flex-wrap align-items-start justify-content-between gap-3">
                <div className="stack-1 small">
                  <div className="d-flex align-items-center gap-2">
                    <Badge variant="warning">{rep.entityType}</Badge>
                    <Badge status={rep.status}>{rep.status}</Badge>
                    <span className="fw-semibold text-dark">{rep.reason}</span>
                  </div>
                  {rep.description && <p className="small text-secondary">{rep.description}</p>}
                  <p className="small text-secondary">
                    Reported by {rep.reporterId?.name} ({rep.reporterId?.email}) •{' '}
                    {new Date(rep.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="d-flex gap-2">
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleUpdateReport(rep._id, 'resolved')}
                  >
                    Resolve
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleUpdateReport(rep._id, 'dismissed')}
                  >
                    Dismiss
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Card className="activity-card" title="Recent System Activity Logs">
        {logs.length === 0 ? (
          <p className="small text-secondary">No activity logs yet.</p>
        ) : (
          <div className="activity-log-list small">
            {logs.map((log) => (
              <div key={log._id} className="activity-log-row">
                <div className="activity-log-description">
                  <span className="fw-semibold text-dark">{log.action}</span>
                  <span className="text-secondary">
                    {' '}
                    • {log.userId?.name || 'User'} ({log.userId?.role || '—'}) • {log.details}
                  </span>
                </div>
                <span className="activity-log-time text-secondary">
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

export default AdminReportsLogsPage;
