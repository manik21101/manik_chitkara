import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import { setAuthError, setAuthLoading, setCredentials } from '../../store/slices/authSlice';
import { useToast } from '../../context/ToastContext';
import FormField, { inputClass } from '../../components/common/FormField';
import Button from '../../components/common/Button';
import ErrorBanner from '../../components/common/ErrorBanner';
import AuthShell from '../../components/layout/AuthShell';
import { BriefcaseIcon } from '../../components/common/Icons';

const ROLE_HOME = {
  candidate: '/candidate/overview',
  recruiter: '/recruiter/overview',
  admin: '/admin/overview'
};

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { loading, error } = useSelector((state) => state.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      dispatch(setAuthError('Email and password are required.'));
      return;
    }

    dispatch(setAuthLoading(true));
    try {
      const res = await fetchClient.post('/auth/login', { email, password });
      const { token, user } = res.data.data;
      dispatch(setCredentials({ token, user }));
      showToast(`Welcome back, ${user.name}!`, 'success');
      navigate(ROLE_HOME[user.role] || '/');
    } catch (err) {
      dispatch(setAuthError(getErrorMessage(err, 'Login failed.')));
    }
  };

  return (
    <AuthShell>
      <div className="auth-card stack-4">
        <div className="d-flex align-items-center gap-3">
          <span className="hs-brand-mark" style={{ width: '2.6rem', height: '2.6rem' }}>
            <BriefcaseIcon className="icon-size-5" />
          </span>
          <div>
            <h1 className="mb-0">Welcome back</h1>
            <p className="small text-secondary mb-0">
              Sign in to your HireSphere portal.
            </p>
          </div>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit} className="stack-3">
          <FormField label="Email Address" required>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className={inputClass}
              required
            />
          </FormField>

          <FormField label="Password" required>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className={inputClass}
              required
            />
          </FormField>

          <div className="d-flex justify-content-end">
            <Link to="/forgot-password" className="small text-primary hover-underline">
              Forgot password?
            </Link>
          </div>

          <Button type="submit" loading={loading} className="w-100">
            Sign In
          </Button>
        </form>

        <p className="text-center small text-secondary mb-0 pt-2 border-top">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="text-primary hover-underline">
            Create one
          </Link>
        </p>
      </div>
    </AuthShell>
  );
};

export default LoginPage;
