import { useState } from 'react';
import { Link } from 'react-router-dom';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import FormField, { inputClass } from '../../components/common/FormField';
import Button from '../../components/common/Button';
import ErrorBanner from '../../components/common/ErrorBanner';
import AuthShell from '../../components/layout/AuthShell';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resetInfo, setResetInfo] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setResetInfo(null);
    try {
      const res = await fetchClient.post('/auth/forgot-password', { email });
      setResetInfo(res.data);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className="auth-card stack-4">
        <div>
          <h1 className="text-dark">Forgot Password</h1>
          <p className="small text-secondary mb-0 mt-1">
            Enter your registered email to request password reset instructions.
          </p>
        </div>

        <ErrorBanner message={error} />

        <form onSubmit={handleSubmit} className="stack-4">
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
          <Button type="submit" loading={loading} className="w-100">
            Request Password Reset
          </Button>
        </form>

        {resetInfo && (
          <div className="p-4 rounded-3 bg-success-subtle border border-success-subtle small text-success-emphasis stack-2">
            <p className="fw-semibold">{resetInfo.message}</p>
            {resetInfo.data?.resetToken && (
              <>
                <p>Reset Token (expires in {resetInfo.data.expiresInMinutes} min):</p>
                <code className="d-block p-2 bg-white rounded border border-success-subtle break-all">
                  {resetInfo.data.resetToken}
                </code>
                <Link
                  to={`/reset-password/${resetInfo.data.resetToken}`}
                  className="d-inline-block fw-semibold text-primary hover-underline"
                >
                  Proceed to Reset Password →
                </Link>
              </>
            )}
          </div>
        )}

        <Link to="/login" className="d-block text-center small text-primary hover-underline">
          Back to Sign In
        </Link>
      </div>
    </AuthShell>
  );
};

export default ForgotPasswordPage;
