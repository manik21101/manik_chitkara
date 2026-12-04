import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import {
  ArrowRightIcon,
  BriefcaseIcon,
  CalendarIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  UserIcon
} from '../../components/common/Icons';

const ROLE_HOME = {
  candidate: '/candidate/overview',
  recruiter: '/recruiter/overview',
  admin: '/admin/overview'
};

const PREVIEW_STAGES = [
  { role: 'Senior Frontend Engineer', company: 'TechNova Labs', stage: 'Interview Scheduled', match: 92 },
  { role: 'Product Designer', company: 'CloudScale Systems', stage: 'Shortlisted', match: 86 },
  { role: 'Backend Node.js Developer', company: 'FinEdge Core', stage: 'Selected', match: 95 }
];

const HomePage = () => {
  const { user, token } = useSelector((state) => state.auth);

  return (
    <main>
      <section className="hs-hero-band">
        <div className="hs-hero-inner">
          <div className="row align-items-center g-4 g-lg-5">
            <div className="col-lg-7">
              <span className="hero-kicker mb-3">
                <SparklesIcon className="icon-size-4" />
                <span>Nordic-Precision Applicant Tracking</span>
              </span>
              <h1 className="hero-title mb-3">
                Hire with clarity.{' '}
                <span className="hero-title-accent">Grow with confidence.</span>
              </h1>
              <p className="hero-description mb-4">
                HireSphere brings candidates, hiring teams, and platform governance into one calm,
                structured workspace — complete with transparent skill matching, calendar-synced
                interviews, and live pipeline telemetry.
              </p>
              <div className="d-flex flex-wrap gap-3">
                <Button as={Link} to="/jobs" size="lg" className="d-inline-flex align-items-center gap-2">
                  <span>Explore Open Roles</span>
                  <ArrowRightIcon className="icon-size-4" />
                </Button>
                {token && user ? (
                  <Button as={Link} to={ROLE_HOME[user.role] || '/'} variant="amber" size="lg">
                    Open {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Workspace
                  </Button>
                ) : (
                  <Button as={Link} to="/register" variant="secondary" size="lg">
                    Create Free Account
                  </Button>
                )}
              </div>

              <div className="hero-metrics">
                <div>
                  <div className="hero-metric-value">3 Workspaces</div>
                  <div className="hero-metric-label">Candidate, Recruiter &amp; Admin</div>
                </div>
                <div>
                  <div className="hero-metric-value">Live Sync</div>
                  <div className="hero-metric-label">Instant Socket Notifications</div>
                </div>
                <div>
                  <div className="hero-metric-value">Smart Fit</div>
                  <div className="hero-metric-label">Skill Overlap Scoring</div>
                </div>
              </div>
            </div>

            <div className="col-lg-5">
              <div className="hs-pipeline-preview">
                <div className="hs-pipeline-preview-header d-flex align-items-center justify-content-between mb-3 pb-3">
                  <div className="d-flex align-items-center gap-2">
                    <span
                      className="hs-kpi-icon"
                      style={{
                        width: '2.15rem',
                        height: '2.15rem',
                        background: 'rgba(217, 119, 6, 0.2)',
                        color: '#fbbf24'
                      }}
                    >
                      <CalendarIcon className="icon-size-4" />
                    </span>
                    <div>
                      <div className="small fw-bold text-white">Live Hiring Pipeline</div>
                      <div className="font-11" style={{ color: 'var(--hs-rail-muted)' }}>
                        End-to-end application tracking
                      </div>
                    </div>
                  </div>
                  <Badge variant="warning">Live</Badge>
                </div>

                <div className="stack-2">
                  {PREVIEW_STAGES.map((item) => (
                    <div key={item.role} className="hs-preview-stage">
                      <div className="min-w-0">
                        <div className="small fw-bold text-white text-truncate">{item.role}</div>
                        <div className="font-11" style={{ color: 'var(--hs-rail-muted)' }}>
                          {item.company}
                        </div>
                      </div>
                      <div className="text-end shrink-0">
                        <Badge status={item.stage}>{item.stage}</Badge>
                        <div className="font-11 fw-bold hs-preview-match mt-1">
                          {item.match}% Match
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  className="mt-3 pt-3 d-flex align-items-center justify-content-between small"
                  style={{ borderTop: '1px solid rgba(255, 255, 255, 0.12)' }}
                >
                  <span className="d-inline-flex align-items-center gap-1" style={{ color: '#d8e2dc' }}>
                    <CheckCircleIcon className="icon-size-4" style={{ color: '#fbbf24' }} />
                    <span>One-click .ICS &amp; offer letters</span>
                  </span>
                  <Link to="/jobs" className="fw-semibold" style={{ color: '#fbbf24' }}>
                    Explore →
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="page-container px-3 px-sm-4 py-5 stack-6">
        <section className="row g-3 g-lg-4" aria-label="Platform features">
          <div className="col-md-6 col-lg-4">
            <article className="feature-card">
              <div className="feature-card-icon hs-kpi-icon-forest">
                <UserIcon className="icon-size-5" />
              </div>
              <h2>For Job Seekers</h2>
              <p>
                Build a structured profile, parse your PDF resume with full review control, inspect
                skill overlap scores, and track every interview round.
              </p>
            </article>
          </div>
          <div className="col-md-6 col-lg-4">
            <article className="feature-card">
              <div className="feature-card-icon hs-kpi-icon-amber">
                <BriefcaseIcon className="icon-size-5" />
              </div>
              <h2>For Recruiters</h2>
              <p>
                Publish verified openings, move candidates across clear pipeline stages, schedule
                interviews with calendar exports, and issue offer letters.
              </p>
            </article>
          </div>
          <div className="col-md-6 col-lg-4">
            <article className="feature-card">
              <div className="feature-card-icon hs-kpi-icon-moss">
                <ShieldCheckIcon className="icon-size-5" />
              </div>
              <h2>For Administrators</h2>
              <p>
                Verify employer profiles, monitor platform-wide hiring conversion funnels, moderate
                listings, and audit every action from one control rail.
              </p>
            </article>
          </div>
        </section>

        <section className="hs-cta-banner d-flex flex-wrap align-items-center justify-content-between gap-4">
          <div>
            <h2 className="fs-4 fw-bold mb-1">
              Ready to streamline your next career move or hire?
            </h2>
            <p className="small mb-0">
              Jump into open roles right away or sign in to access your dedicated workspace rail.
            </p>
          </div>
          <div className="d-flex flex-wrap gap-2">
            <Button as={Link} to="/jobs" variant="light" className="fw-semibold">
              View Open Roles
            </Button>
            {!token && (
              <Button as={Link} to="/login" variant="amber" className="fw-semibold">
                Sign In
              </Button>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};

export default HomePage;
