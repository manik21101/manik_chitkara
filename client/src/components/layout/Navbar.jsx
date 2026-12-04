import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Container, Nav, Navbar as BootstrapNavbar } from 'react-bootstrap';
import { logout } from '../../store/slices/authSlice';
import { clearNotifications } from '../../store/slices/notificationsSlice';
import NotificationBell from '../notifications/NotificationBell';
import { BriefcaseIcon, LogOutIcon } from '../common/Icons';
import Button from '../common/Button';

const ROLE_HOME = {
  candidate: '/candidate/overview',
  recruiter: '/recruiter/overview',
  admin: '/admin/overview'
};

const getInitials = (name = '') =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join('') || 'U';

const Navbar = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(clearNotifications());
    navigate('/login');
  };

  return (
    <BootstrapNavbar expand="md" sticky="top" className="no-print site-navbar">
      <Container fluid className="px-3 px-lg-4">
        <BootstrapNavbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2">
          <span className="hs-brand-mark">
            <BriefcaseIcon className="icon-size-4" />
          </span>
          <span>HireSphere</span>
        </BootstrapNavbar.Brand>
        <BootstrapNavbar.Toggle aria-controls="main-navigation" />
        <BootstrapNavbar.Collapse id="main-navigation">
          <Nav className="me-auto ms-md-4 gap-1">
            <Nav.Link as={NavLink} to="/jobs">
              Browse Jobs
            </Nav.Link>
            {token && user && (
              <Nav.Link as={NavLink} to={ROLE_HOME[user.role] || '/'}>
                Workspace
              </Nav.Link>
            )}
          </Nav>
          <Nav className="align-items-md-center gap-2 pt-2 pt-md-0">
            {token && user ? (
              <>
                <NotificationBell />
                <div className="hs-user-pill">
                  <span className="hs-user-avatar">{getInitials(user.name)}</span>
                  <span className="small fw-semibold text-dark text-truncate" style={{ maxWidth: '9.5rem' }}>
                    {user.name}
                  </span>
                  <span className="hs-role-tag">{user.role}</span>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleLogout}
                  className="d-inline-flex align-items-center gap-1"
                >
                  <LogOutIcon className="icon-size-4" />
                  <span>Sign Out</span>
                </Button>
              </>
            ) : (
              <>
                <Nav.Link as={NavLink} to="/login">
                  Log In
                </Nav.Link>
                <Button as={Link} to="/register" variant="amber" size="sm">
                  Create Account
                </Button>
              </>
            )}
          </Nav>
        </BootstrapNavbar.Collapse>
      </Container>
    </BootstrapNavbar>
  );
};

export default Navbar;
