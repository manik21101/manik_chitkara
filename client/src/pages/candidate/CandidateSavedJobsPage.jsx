import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import { useToast } from '../../context/ToastContext';
import JobCard from '../../components/jobs/JobCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';
import EmptyState from '../../components/common/EmptyState';
import Button from '../../components/common/Button';

const CandidateSavedJobsPage = () => {
  const { showToast } = useToast();
  const [savedJobs, setSavedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSaved = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchClient.get('/saved-jobs');
      setSavedJobs(res.data.data.savedJobs || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSaved();
  }, [fetchSaved]);

  const handleToggleSave = async (jobId) => {
    try {
      await fetchClient.delete(`/saved-jobs/${jobId}`);
      setSavedJobs((prev) => prev.filter((item) => item.job._id !== jobId));
      showToast('Removed from saved jobs.', 'info');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading saved jobs..." />;
  if (error) return <ErrorBanner message={error} onRetry={fetchSaved} />;

  return (
    <div className="stack-6">
      <div>
        <h1 className="fs-3 fw-bold text-dark">Saved Jobs Wishlist</h1>
        <p className="small text-secondary">{savedJobs.length} saved positions</p>
      </div>

      {savedJobs.length === 0 ? (
        <EmptyState
          title="No saved jobs yet"
          description="Bookmark jobs while browsing so you can review and apply later."
          action={
            <Link to="/jobs">
              <Button>Browse Jobs</Button>
            </Link>
          }
        />
      ) : (
        <div className="layout-grid layout-grid-1 layout-grid-md-2 gap-5">
          {savedJobs.map((item) => (
            <JobCard
              key={item._id}
              job={item.job}
              onToggleSave={() => handleToggleSave(item.job._id)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default CandidateSavedJobsPage;
