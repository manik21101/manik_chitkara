import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import { useToast } from '../../context/ToastContext';
import FormField, { inputClass } from '../../components/common/FormField';
import Button from '../../components/common/Button';
import ErrorBanner from '../../components/common/ErrorBanner';
import AuthShell from '../../components/layout/AuthShell';

const ResetPasswordPage = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setLoading(true);
    setError('');
    try {
      await fetchClient.post(`/auth/reset-password/${token}`, { password });
      showToast('Password reset successful. Please sign in.', 'success');
      navigate('/login');
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="auth-card stack-4">
        <h1 className="text-dark">Set New Password</h1>
        <ErrorBanner message={error} />
        <form onSubmit={handleSubmit} className="stack-4">
          <FormField label="New Password" required>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={inputClass}
              required
            />
          </FormField>
          <FormField label="Confirm New Password" required>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputClass}
              required
            />
          </FormField>
          <Button type="submit" loading={loading} className="w-100">
            Reset Password
          </Button>
        </form>
        <Link to="/login" className="d-block text-center small text-primary hover-underline">
          Back to Sign In
        </Link>
      </div>
    </AuthShell>
  );
};

export default ResetPasswordPage;
