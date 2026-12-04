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
import { BriefcaseIcon, UserIcon } from '../../components/common/Icons';

const ROLE_OPTIONS = [
  {
    value: 'candidate',
    title: 'Job Seeker',
    subtitle: 'Find roles & track apps',
    Icon: UserIcon
  },
  {
    value: 'recruiter',
    title: 'Recruiter',
    subtitle: 'Post jobs & hire talent',
    Icon: BriefcaseIcon
  }
];

const RegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { loading, error } = useSelector((state) => state.auth);

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'candidate'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) {
      dispatch(setAuthError('Password must be at least 6 characters long.'));
      return;
    }
    if (form.password !== form.confirmPassword) {
      dispatch(setAuthError('Passwords do not match.'));
      return;
    }

    dispatch(setAuthLoading(true));
    try {
      const res = await fetchClient.post('/auth/register', {
        name: form.name,
        email: form.email,
        password: form.password,
        role: form.role
      });
      const { token, user } = res.data.data;
      dispatch(setCredentials({ token, user }));
      showToast('Account created successfully!', 'success');
      navigate(user.role === 'recruiter' ? '/recruiter/company' : '/candidate/profile');
    } catch (err) {
      dispatch(setAuthError(getErrorMessage(err, 'Registration failed.')));
    }
  };

  return (
    <AuthShell>
      <div className="auth-card stack-4">
        <div>
          <h1>Create your account</h1>
          <p className="small text-secondary mb-0">
            Join HireSphere as a job seeker or an employer recruiter.
          </p>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit} className="stack-3">
          <FormField label="Account Role" required>
            <div className="layout-grid layout-grid-2 gap-2">
              {ROLE_OPTIONS.map(({ value, title, subtitle, Icon }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, role: value }))}
                  className={`hs-role-selector ${form.role === value ? 'active' : ''}`}
                >
                  <div className="d-flex align-items-center gap-2 fw-bold small">
                    <Icon className="icon-size-4" />
                    <span>{title}</span>
                  </div>
                  <span className="font-11 text-secondary">{subtitle}</span>
                </button>
              ))}
            </div>
          </FormField>

          <FormField label="Full Name" required>
            <input
              type="text"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              placeholder="Aarav Sharma"
              className={inputClass}
              required
            />
          </FormField>

          <FormField label="Email Address" required>
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              placeholder="you@example.com"
              className={inputClass}
              required
            />
          </FormField>

          <FormField label="Password" required hint="Minimum 6 characters">
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm((p) => ({ ...p, password: e.target.value }))}
              className={inputClass}
              required
            />
          </FormField>

          <FormField label="Confirm Password" required>
            <input
              type="password"
              value={form.confirmPassword}
              onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
              className={inputClass}
              required
            />
          </FormField>

          <Button type="submit" loading={loading} className="w-100">
            Create Account
          </Button>
        </form>

        <p className="text-center small text-secondary mb-0 pt-2 border-top">
          Already registered?{' '}
          <Link to="/login" className="text-primary hover-underline">
            Sign in
          </Link>
        </p>
      </div>
    </AuthShell>
  );
};

export default RegisterPage;
