import { BriefcaseIcon, CalendarIcon, CheckCircleIcon, SparklesIcon } from '../common/Icons';

const HIGHLIGHTS = [
  {
    Icon: SparklesIcon,
    title: 'Transparent Skill Matching',
    description: 'Instant overlap visibility between candidate resumes and job requirements.'
  },
  {
    Icon: CalendarIcon,
    title: 'Structured Interview Pipeline',
    description: 'Multi-round scorecards, .ICS calendar exports, and live stage tracking.'
  },
  {
    Icon: CheckCircleIcon,
    title: 'Verified Employers & Offers',
    description: 'Admin-verified company profiles and one-click printable offer letters.'
  }
];

const AuthShell = ({ children }) => (
  <div className="hs-auth-split">
    <section className="hs-auth-showcase" aria-label="Platform highlights">
      <div className="d-flex align-items-center gap-2">
        <span
          className="hs-brand-mark"
          style={{ width: '2.35rem', height: '2.35rem' }}
        >
          <BriefcaseIcon className="icon-size-4" />
        </span>
        <span className="fs-5 fw-bold text-white" style={{ fontFamily: 'var(--hs-font-display)' }}>
          HireSphere ATS
        </span>
      </div>

      <div className="stack-4 my-auto py-4">
        <span
          className="hs-rail-portal-badge align-self-start"
          style={{ fontSize: '0.72rem' }}
        >
          Nordic Workspace
        </span>
        <h2>Calm, structured hiring from application to offer.</h2>
        <p className="mb-0" style={{ color: 'var(--hs-rail-text)', opacity: 0.86, maxWidth: '28rem' }}>
          One unified full-bleed platform connecting job seekers, recruiters, and administrators
          with real-time clarity.
        </p>

        <div className="stack-2 pt-2">
          {HIGHLIGHTS.map(({ Icon, title, description }) => (
            <div key={title} className="hs-auth-feature-item">
              <span
                className="hs-kpi-icon shrink-0"
                style={{
                  width: '2.2rem',
                  height: '2.2rem',
                  background: 'rgba(217, 119, 6, 0.2)',
                  color: '#fbbf24'
                }}
              >
                <Icon className="icon-size-4" />
              </span>
              <div>
                <div className="small fw-bold text-white">{title}</div>
                <div className="font-11 mt-1" style={{ color: 'var(--hs-rail-muted)' }}>
                  {description}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="font-11" style={{ color: 'var(--hs-rail-muted)' }}>
        Role-protected portals • Real-time Socket.IO sync • PDF resume parsing
      </div>
    </section>

    <section className="hs-auth-form-pane">
      <div className="auth-layout">{children}</div>
    </section>
  </div>
);

export default AuthShell;
