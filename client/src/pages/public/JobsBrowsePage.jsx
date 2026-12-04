import { useCallback, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import {
  resetJobFilters,
  setJobFilters,
  setJobsData,
  setJobsError,
  setJobsLoading,
  toggleJobSavedLocal
} from '../../store/slices/jobsSlice';
import { useDebounce } from '../../hooks/useDebounce';
import { useToast } from '../../context/ToastContext';
import JobFilters from '../../components/jobs/JobFilters';
import JobCard from '../../components/jobs/JobCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';
import EmptyState from '../../components/common/EmptyState';
import Pagination from '../../components/common/Pagination';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';

const JobsBrowsePage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { items, meta, filters, loading, error } = useSelector((state) => state.jobs);
  const user = useSelector((state) => state.auth.user);

  const debouncedSearch = useDebounce(filters.search, 350);
  const debouncedLocation = useDebounce(filters.location, 350);

  const fetchJobs = useCallback(async () => {
    dispatch(setJobsLoading(true));
    try {
      const params = {
        page: filters.page,
        limit: filters.limit,
        sort: filters.sort
      };
      if (debouncedSearch) params.search = debouncedSearch;
      if (debouncedLocation) params.location = debouncedLocation;
      if (filters.jobType) params.jobType = filters.jobType;
      if (filters.experience) params.experience = filters.experience;
      if (filters.minSalary) params.minSalary = filters.minSalary;
      if (filters.maxSalary) params.maxSalary = filters.maxSalary;

      const res = await fetchClient.get('/jobs', { params });
      dispatch(setJobsData({ jobs: res.data.data.jobs, meta: res.data.meta }));
    } catch (err) {
      dispatch(setJobsError(getErrorMessage(err, 'Failed to load job listings.')));
    }
  }, [
    dispatch,
    filters.page,
    filters.limit,
    filters.sort,
    filters.jobType,
    filters.experience,
    filters.minSalary,
    filters.maxSalary,
    debouncedSearch,
    debouncedLocation
  ]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const handleFilterChange = useCallback(
    (patch) => {
      dispatch(setJobFilters(patch));
    },
    [dispatch]
  );

  const handleClearFilters = useCallback(() => {
    dispatch(resetJobFilters());
  }, [dispatch]);

  const handleToggleSave = useCallback(
    async (jobId, currentlySaved) => {
      if (!user || user.role !== 'candidate') {
        showToast('Please log in as a candidate to save jobs.', 'warning');
        return;
      }
      try {
        if (currentlySaved) {
          await fetchClient.delete(`/saved-jobs/${jobId}`);
          showToast('Removed from saved jobs.', 'info');
        } else {
          await fetchClient.post(`/saved-jobs/${jobId}`);
          showToast('Job saved to your wishlist.', 'success');
        }
        dispatch(toggleJobSavedLocal(jobId));
      } catch (err) {
        showToast(getErrorMessage(err), 'error');
      }
    },
    [user, dispatch, showToast]
  );

  return (
    <div className="hs-jobs-workspace stack-4">
      <div className="d-flex flex-wrap align-items-end justify-content-between gap-3 pb-3 border-bottom">
        <div>
          <span className="hero-kicker mb-2">Open Opportunities</span>
          <h1 className="fs-2 fw-bold text-dark mb-1">Browse Job Openings</h1>
          <p className="small text-secondary mb-0">
            Showing <span className="fw-semibold text-dark">{items.length}</span> of{' '}
            <span className="fw-semibold text-dark">{meta.total}</span> active opportunities
          </p>
        </div>
        <Badge variant="warning">Live Skill Matching</Badge>
      </div>

      <div className="hs-jobs-split">
        <JobFilters
          filters={filters}
          onChange={handleFilterChange}
          onClear={handleClearFilters}
        />

        <div className="min-w-0 stack-4">
          <ErrorBanner message={error} onRetry={fetchJobs} />

          {loading ? (
            <LoadingSpinner label="Searching jobs..." />
          ) : items.length === 0 ? (
            <EmptyState
              title="No matching jobs found"
              description="Try broadening your search keywords or clearing your active filters."
              action={
                <Button variant="secondary" onClick={handleClearFilters}>
                  Clear All Filters
                </Button>
              }
            />
          ) : (
            <>
              <div className="layout-grid layout-grid-1 layout-grid-md-2 gap-4">
                {items.map((job) => (
                  <JobCard
                    key={job._id}
                    job={job}
                    onToggleSave={handleToggleSave}
                    showSaveButton={!user || user.role === 'candidate'}
                  />
                ))}
              </div>
              <Pagination
                page={meta.page}
                totalPages={meta.totalPages}
                onPageChange={(page) => handleFilterChange({ page })}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default JobsBrowsePage;
