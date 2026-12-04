import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import DataTable from '../../components/common/DataTable';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';
import {
  BarChartIcon,
  BriefcaseIcon,
  CalendarIcon,
  CheckCircleIcon,
  UsersIcon
} from '../../components/common/Icons';

const RecruiterOverviewPage = () => {
  const [analytics, setAnalytics] = useState(null);
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [anaRes, compRes] = await Promise.all([
          fetchClient.get('/analytics/recruiter'),
          fetchClient.get('/companies/my')
        ]);
        setAnalytics(anaRes.data.data);
        setCompany(compRes.data.data.company);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  if (loading) return <LoadingSpinner label="Loading recruitment analytics..." />;
  if (error) return <ErrorBanner message={error} />;

  const summary = analytics?.summary || {};
  const funnel = analytics?.funnelByStage || [];
  const maxStageCount = Math.max(1, ...funnel.map((f) => f.count));

  const jobColumns = [
    { key: 'jobTitle', label: 'Job Title' },
    {
      key: 'jobStatus',
      label: 'Status',
      render: (row) => <Badge status={row.jobStatus}>{row.jobStatus}</Badge>
    },
    { key: 'totalApplications', label: 'Total Applicants' },
    { key: 'shortlisted', label: 'Shortlisted' },
    { key: 'interviewScheduled', label: 'Interviews' },
    { key: 'selected', label: 'Selected' },
    {
      key: 'actions',
      label: 'Pipeline',
      render: (row) => (
        <Link
          to={`/recruiter/applicants?jobId=${row.jobId}`}
          className="small fw-semibold text-primary hover-underline"
        >
          Manage →
        </Link>
      )
    }
  ];

  return (
    <div className="stack-6">
      <div className="hs-workspace-strip">
        <div>
          <span className="hero-kicker mb-2">Recruiter Workspace</span>
          <h1>Recruitment Overview &amp; Analytics</h1>
          {company ? (
            <div className="d-flex align-items-center gap-2 mt-2 small text-secondary">
              <span className="fw-medium text-dark">{company.name}</span>
              <Badge status={company.verificationStatus}>
                Verification: {company.verificationStatus}
              </Badge>
            </div>
          ) : (
            <Link to="/recruiter/company" className="small text-warning fw-medium hover-underline d-inline-block mt-1">
              Register your company profile to start hiring →
            </Link>
          )}
        </div>
        <Button as={Link} to="/recruiter/jobs" variant="amber" size="sm">
          Manage Job Postings
        </Button>
      </div>

      <div className="layout-grid layout-grid-2 layout-grid-lg-5 gap-3">
        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Active Jobs</p>
            <span className="hs-kpi-icon hs-kpi-icon-forest">
              <BriefcaseIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-3 fw-bold text-dark mt-2 mb-0">
            {summary.activeJobs || 0} / {summary.totalJobs || 0}
          </p>
        </div>

        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Applications</p>
            <span className="hs-kpi-icon hs-kpi-icon-moss">
              <UsersIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-3 fw-bold text-primary mt-2 mb-0">{summary.totalApplications || 0}</p>
        </div>

        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Interviews</p>
            <span className="hs-kpi-icon hs-kpi-icon-amber">
              <CalendarIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-3 fw-bold text-accent mt-2 mb-0">
            {summary.upcomingInterviewsCount || 0}
          </p>
        </div>

        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Selected</p>
            <span className="hs-kpi-icon hs-kpi-icon-moss">
              <CheckCircleIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-3 fw-bold text-success mt-2 mb-0">{summary.selectedCount || 0}</p>
        </div>

        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Selection Rate</p>
            <span className="hs-kpi-icon hs-kpi-icon-forest">
              <BarChartIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-3 fw-bold text-dark mt-2 mb-0">{summary.selectionRate || 0}%</p>
        </div>
      </div>

      <Card title="Hiring Funnel by Stage" subtitle="Aggregated candidate distribution across pipeline stages">
        <div className="stack-3">
          {funnel.map((item) => (
            <div key={item.stage} className="stack-1">
              <div className="d-flex justify-content-between small fw-semibold">
                <span className="text-dark">{item.stage}</span>
                <span className="text-primary">{item.count}</span>
              </div>
              <div className="hs-progress-track">
                <div
                  className="hs-progress-fill"
                  style={{ width: `${(item.count / maxStageCount) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card title="Applications per Job">
        <DataTable
          columns={jobColumns}
          data={analytics?.applicationsPerJob || []}
          keyField="jobId"
          emptyMessage="No job application metrics yet."
        />
      </Card>
    </div>
  );
};

export default RecruiterOverviewPage;
