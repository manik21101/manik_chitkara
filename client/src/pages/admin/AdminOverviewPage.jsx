import { useEffect, useState } from 'react';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import Card from '../../components/common/Card';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';
import {
  BriefcaseIcon,
  BuildingIcon,
  FlagIcon,
  UsersIcon
} from '../../components/common/Icons';

const AdminOverviewPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true);
      try {
        const res = await fetchClient.get('/admin/analytics');
        setData(res.data.data);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, []);

  if (loading) return <LoadingSpinner label="Loading platform analytics..." />;
  if (error) return <ErrorBanner message={error} />;

  const t = data?.totals || {};
  const funnel = data?.applicationFunnel || [];
  const maxCount = Math.max(1, ...funnel.map((f) => f.count));

  return (
    <div className="stack-6">
      <div className="hs-workspace-strip">
        <div>
          <span className="hero-kicker mb-2">Admin Control Rail</span>
          <h1>Platform Analytics</h1>
        </div>
      </div>

      <div className="layout-grid layout-grid-2 layout-grid-lg-4 gap-3">
        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Total Users</p>
            <span className="hs-kpi-icon hs-kpi-icon-forest">
              <UsersIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-2 fw-bold text-dark mt-2 mb-1">{t.users || 0}</p>
          <p className="font-11 text-secondary mb-0">
            {t.candidates || 0} candidates • {t.recruiters || 0} recruiters
          </p>
        </div>

        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Companies</p>
            <span className="hs-kpi-icon hs-kpi-icon-amber">
              <BuildingIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-2 fw-bold text-primary mt-2 mb-1">{t.companies || 0}</p>
          <p className="font-11 text-warning fw-semibold mb-0">{t.pendingCompanies || 0} pending approval</p>
        </div>

        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Jobs &amp; Applications</p>
            <span className="hs-kpi-icon hs-kpi-icon-moss">
              <BriefcaseIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-2 fw-bold text-dark mt-2 mb-1">
            {t.jobs || 0} / {t.applications || 0}
          </p>
          <p className="font-11 text-secondary mb-0">{t.interviews || 0} interviews scheduled</p>
        </div>

        <div className="hs-kpi-card">
          <div className="d-flex align-items-center justify-content-between gap-2">
            <p className="small fw-medium text-secondary mb-0">Pending Reports</p>
            <span className="hs-kpi-icon hs-kpi-icon-rose">
              <FlagIcon className="icon-size-4" />
            </span>
          </div>
          <p className="fs-2 fw-bold text-danger mt-2 mb-0">{t.pendingReports || 0}</p>
        </div>
      </div>

      <Card title="Platform-Wide Application Funnel" subtitle="Candidate progression across all active postings">
        <div className="stack-3">
          {funnel.map((row) => (
            <div key={row.stage} className="stack-1">
              <div className="d-flex justify-content-between small fw-semibold">
                <span className="text-dark">{row.stage}</span>
                <span className="text-primary">{row.count}</span>
              </div>
              <div className="hs-progress-track">
                <div
                  className="hs-progress-fill"
                  style={{ width: `${(row.count / maxCount) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
};

export default AdminOverviewPage;
