import { useCallback, useEffect, useState } from 'react';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';

const AdminJobsPage = () => {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchClient.get('/admin/jobs');
      setJobs(res.data.data.jobs || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleModerate = async (jobId, moderationStatus) => {
    try {
      await fetchClient.patch(`/admin/jobs/${jobId}/moderate`, { moderationStatus });
      showToast(`Job moderation status set to ${moderationStatus}.`, 'success');
      fetchJobs();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (jobId) => {
    if (!window.confirm('Delete this job posting permanently?')) return;
    try {
      await fetchClient.delete(`/jobs/${jobId}`);
      showToast('Job removed.', 'info');
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading platform jobs..." />;
  if (error) return <ErrorBanner message={error} onRetry={fetchJobs} />;

  return (
    <div className="stack-6">
      <h1 className="fs-3 fw-bold text-dark">Job Moderation</h1>

      <div className="stack-4">
        {jobs.map((job) => (
          <Card key={job._id}>
            <div className="d-flex flex-wrap align-items-start justify-content-between gap-4">
              <div className="stack-1">
                <div className="d-flex flex-wrap align-items-center gap-2">
                  <h3 className=" fw-semibold text-dark">{job.title}</h3>
                  <Badge status={job.status}>{job.status}</Badge>
                  <Badge status={job.moderationStatus}>Mod: {job.moderationStatus}</Badge>
                </div>
                <p className="small text-secondary">
                  {job.companyId?.name} • {job.location} • Posted by {job.recruiterId?.name}
                </p>
              </div>
              <div className="d-flex flex-wrap gap-2">
                {job.moderationStatus !== 'approved' && (
                  <Button
                    variant="success"
                    size="sm"
                    onClick={() => handleModerate(job._id, 'approved')}
                  >
                    Approve
                  </Button>
                )}
                {job.moderationStatus !== 'removed' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleModerate(job._id, 'removed')}
                  >
                    Hide / Remove
                  </Button>
                )}
                <Button variant="danger" size="sm" onClick={() => handleDelete(job._id)}>
                  Delete
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default AdminJobsPage;
