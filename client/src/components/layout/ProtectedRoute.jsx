import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';
import LoadingSpinner from '../common/LoadingSpinner';

const ROLE_HOME = {
  candidate: '/candidate/overview',
  recruiter: '/recruiter/overview',
  admin: '/admin/overview'
};

const ProtectedRoute = ({ allowedRoles }) => {
  const { token, user, initialized } = useSelector((state) => state.auth);

  if (!initialized) {
    return <LoadingSpinner label="Verifying session..." />;
  }

  if (!token || !user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={ROLE_HOME[user.role] || '/'} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
