import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';
import {
  BookmarkIcon,
  CalendarIcon,
  CheckCircleIcon,
  FileTextIcon
} from '../../components/common/Icons';

const CandidateOverviewPage = () => {
  const [profile, setProfile] = useState(null);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [savedCount, setSavedCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadOverview = async () => {
      setLoading(true);
      try {
        const [profRes, appRes, intRes, savedRes] = await Promise.all([
          fetchClient.get('/candidate/profile'),
          fetchClient.get('/applications/my'),
          fetchClient.get('/interviews/my'),
          fetchClient.get('/saved-jobs')
        ]);
        setProfile(profRes.data.data.profile);
        setApplications(appRes.data.data.applications || []);
        setInterviews(intRes.data.data.interviews || []);
        setSavedCount((savedRes.data.data.savedJobs || []).length);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadOverview();
  }, []);

  if (loading) return <LoadingSpinner label="Loading candidate dashboard..." />;
  if (error) return <ErrorBanner message={error} />;

  const completion = profile?.completionPercentage || 0;
  const upcomingInterviews = interviews.filter(
    (i) => ['Scheduled', 'Rescheduled'].includes(i.status) && new Date(i.date) >= new Date()
  );
  const activePipelineCount = applications.filter((a) =>
    ['Shortlisted', 'Interview Scheduled'].includes(a.status)
  ).length;

  return (
    <div className="stack-6">
      <div className="hs-workspace-strip">
        <div>
          <span className="hero-kicker mb-2">Candidate Workspace</span>
          <h1>Candidate Overview</h1>
        </div>
        <Button as={Link} to="/jobs" variant="amber" size="sm">
          Browse Open Jobs
        </Button>
      </div>

      <Card
        title="Profile Completion"
        subtitle="Complete your profile and upload a PDF resume to unlock accurate skill matching."
        actions={
          <Link to="/candidate/profile" className="small fw-semibold text-primary hover-underline">
            Update Profile →
          </Link>
        }
      >
        <div className="stack-2">
          <div className="d-flex align-items-center justify-content-between small fw-semibold">
            <span className="text-secondary">Completion Score</span>
            <Badge variant={completion >= 80 ? 'success' : 'info'}>{completion}%</Badge>
          </div>
          <div className="hs-progress-track">
            <div className="hs-progress-fill" style={{ width: `${completion}%` }} />
          </div>
        </div>
      </Card>

      <div className="layout-grid layout-grid-2 layout-grid-lg-4 gap-3">
        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Total Applications</p>
            <span className="hs-kpi-icon hs-kpi-icon-forest">
              <FileTextIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-2 fw-bold text-dark mt-2 mb-0">{applications.length}</p>
        </div>

        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Shortlisted / Interviewing</p>
            <span className="hs-kpi-icon hs-kpi-icon-amber">
              <CheckCircleIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-2 fw-bold text-accent mt-2 mb-0">{activePipelineCount}</p>
        </div>

        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Upcoming Interviews</p>
            <span className="hs-kpi-icon hs-kpi-icon-moss">
              <CalendarIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-2 fw-bold text-success mt-2 mb-0">{upcomingInterviews.length}</p>
        </div>

        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Saved Jobs</p>
            <span className="hs-kpi-icon hs-kpi-icon-amber">
              <BookmarkIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-2 fw-bold text-dark mt-2 mb-0">{savedCount}</p>
        </div>
      </div>

      <div className="layout-grid layout-grid-1 layout-grid-lg-2 gap-4">
        <Card
          title="Recent Applications"
          actions={
            <Link to="/candidate/applications" className="small fw-semibold text-primary hover-underline">
              View All
            </Link>
          }
        >
          {applications.length === 0 ? (
            <p className="small text-secondary mb-0">You have not applied to any jobs yet.</p>
          ) : (
            <div className="divide-y-border">
              {applications.slice(0, 5).map((app) => (
                <div key={app._id} className="py-3 d-flex align-items-center justify-content-between gap-2">
                  <div className="min-w-0">
                    <p className="small fw-semibold text-dark mb-1 text-truncate">
                      {app.jobId?.title || 'Job'}
                    </p>
                    <p className="font-11 text-secondary mb-0">
                      {app.jobId?.companyId?.name || 'Company'} • Applied{' '}
                      {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <Badge status={app.status}>{app.status}</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title="Upcoming Interviews"
          actions={
            <Link to="/candidate/interviews" className="small fw-semibold text-primary hover-underline">
              Calendar
            </Link>
          }
        >
          {upcomingInterviews.length === 0 ? (
            <p className="small text-secondary mb-0">No upcoming interviews scheduled.</p>
          ) : (
            <div className="divide-y-border">
              {upcomingInterviews.slice(0, 5).map((iv) => (
                <div key={iv._id} className="py-3 stack-1">
                  <div className="d-flex align-items-center justify-content-between gap-2">
                    <p className="small fw-semibold text-dark mb-0">
                      {iv.jobId?.title} ({iv.roundName})
                    </p>
                    <Badge status={iv.status}>{iv.status}</Badge>
                  </div>
                  <p className="font-11 text-secondary mb-0">
                    {new Date(iv.date).toLocaleDateString()} at {iv.time} • {iv.interviewType}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default CandidateOverviewPage;
