import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  ArrowRightIcon,
  BarChartIcon,
  BellIcon,
  BookmarkIcon,
  BriefcaseIcon,
  BuildingIcon,
  CalendarIcon,
  CloseIcon,
  DashboardIcon,
  FileTextIcon,
  FlagIcon,
  MenuIcon,
  PanelLeftCloseIcon,
  PanelLeftOpenIcon,
  SettingsIcon,
  ShieldCheckIcon,
  UserIcon,
  UsersIcon
} from '../common/Icons';

const NAV_BY_ROLE = {
  candidate: [
    { to: '/candidate/overview', label: 'Overview', Icon: DashboardIcon },
    { to: '/jobs', label: 'Browse Jobs', Icon: BriefcaseIcon },
    { to: '/candidate/saved-jobs', label: 'Saved Jobs', Icon: BookmarkIcon },
    { to: '/candidate/applications', label: 'My Applications', Icon: FileTextIcon },
    { to: '/candidate/profile', label: 'Profile & Resume', Icon: UserIcon },
    { to: '/candidate/interviews', label: 'Interviews', Icon: CalendarIcon },
    { to: '/candidate/notifications', label: 'Notifications', Icon: BellIcon },
    { to: '/candidate/settings', label: 'Account Settings', Icon: SettingsIcon }
  ],
  recruiter: [
    { to: '/recruiter/overview', label: 'Overview & Analytics', Icon: BarChartIcon },
    { to: '/recruiter/company', label: 'Company Profile', Icon: BuildingIcon },
    { to: '/recruiter/jobs', label: 'Manage Jobs', Icon: BriefcaseIcon },
    { to: '/recruiter/applicants', label: 'Applicants & Pipeline', Icon: UsersIcon },
    { to: '/recruiter/interviews', label: 'Interviews & Scorecards', Icon: CalendarIcon },
    { to: '/recruiter/activity', label: 'Activity Feed', Icon: BellIcon },
    { to: '/recruiter/settings', label: 'Account Settings', Icon: SettingsIcon }
  ],
  admin: [
    { to: '/admin/overview', label: 'Platform Analytics', Icon: BarChartIcon },
    { to: '/admin/users', label: 'User Management', Icon: UsersIcon },
    { to: '/admin/companies', label: 'Company Verification', Icon: ShieldCheckIcon },
    { to: '/admin/jobs', label: 'Job Moderation', Icon: BriefcaseIcon },
    { to: '/admin/reports', label: 'Reports & Audit Logs', Icon: FlagIcon },
    { to: '/admin/settings', label: 'Account Settings', Icon: SettingsIcon }
  ]
};

const DashboardLayout = () => {
  const user = useSelector((state) => state.auth.user);
  const links = NAV_BY_ROLE[user?.role] || [];
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div
      className={`hs-workspace-shell ${collapsed ? 'is-collapsed' : ''} ${
        mobileOpen ? 'mobile-open' : ''
      }`}
    >
      <div className="hs-mobile-rail-bar no-print">
        <div className="d-flex align-items-center gap-2 min-w-0">
          <span className="hs-rail-portal-badge">{user?.role}</span>
          <span className="small fw-semibold text-white text-truncate">{user?.name}</span>
        </div>
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="btn btn-sm d-inline-flex align-items-center gap-1 text-white border border-secondary"
          style={{ background: 'rgba(255,255,255,0.08)' }}
          aria-label="Open workspace navigation"
        >
          <MenuIcon className="icon-size-4" />
          <span>Menu</span>
        </button>
      </div>

      <div
        className="hs-mobile-rail-backdrop no-print"
        onClick={() => setMobileOpen(false)}
        aria-hidden="true"
      />

      <aside className="hs-left-rail no-print" aria-label="Workspace Navigation">
        <div className="hs-rail-header">
          {!collapsed && (
            <div className="min-w-0">
              <span className="hs-rail-portal-badge">{user?.role} Portal</span>
              <div className="hs-rail-user-name text-truncate mt-2">{user?.name}</div>
              {user?.email && <div className="hs-rail-user-email text-truncate">{user.email}</div>}
            </div>
          )}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="btn btn-sm d-lg-none text-white p-1 border-0"
            aria-label="Close navigation"
          >
            <CloseIcon className="icon-size-5" />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((prev) => !prev)}
            className="btn btn-sm d-none d-lg-inline-flex align-items-center justify-content-center p-1 border-0"
            style={{ color: 'var(--hs-rail-muted)' }}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? (
              <PanelLeftOpenIcon className="icon-size-5" />
            ) : (
              <PanelLeftCloseIcon className="icon-size-5" />
            )}
          </button>
        </div>

        <nav className="hs-rail-nav">
          {links.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              title={collapsed ? label : undefined}
              onClick={() => setMobileOpen(false)}
              className="hs-rail-link"
            >
              <Icon className="icon-size-4 shrink-0" />
              {!collapsed && <span className="text-truncate">{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="hs-rail-footer">
          <Link
            to="/jobs"
            onClick={() => setMobileOpen(false)}
            title={collapsed ? 'Open Job Board' : undefined}
            className="hs-rail-toggle-btn text-decoration-none"
          >
            <BriefcaseIcon className="icon-size-4 shrink-0" />
            {!collapsed && (
              <>
                <span>Open Job Board</span>
                <ArrowRightIcon className="icon-size-4 ms-auto" />
              </>
            )}
          </Link>
        </div>
      </aside>

      <div className="hs-workspace-canvas">
        <div className="hs-workspace-inner">
          <main className="dashboard-main">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
};

export default DashboardLayout;
