import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import { logout, setCurrentUser } from '../../store/slices/authSlice';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import FormField, { inputClass } from '../../components/common/FormField';
import Button from '../../components/common/Button';

const AccountSettingsPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { showToast } = useToast();
  const user = useSelector((state) => state.auth.user);

  const [name, setName] = useState(user?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = { name };
      if (newPassword) {
        payload.currentPassword = currentPassword;
        payload.newPassword = newPassword;
      }
      const res = await fetchClient.put('/auth/profile', payload);
      dispatch(setCurrentUser({ ...user, ...res.data.data.user }));
      setCurrentPassword('');
      setNewPassword('');
      showToast('Account settings updated.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDeactivate = async () => {
    if (!window.confirm('Are you sure you want to deactivate your account?')) return;
    try {
      await fetchClient.put('/auth/profile', { status: 'deactivated' });
      dispatch(logout());
      showToast('Account deactivated.', 'info');
      navigate('/login');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="stack-6">
      <h1 className="fs-3 fw-bold text-dark">Account Settings</h1>

      <Card title="Profile & Security">
        <form onSubmit={handleSave} className="stack-4 width-limit-lg">
          <FormField label="Full Name" required>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              required
            />
          </FormField>

          <FormField label="Email Address">
            <input type="email" value={user?.email || ''} disabled className={`${inputClass} bg-light`} />
          </FormField>

          <FormField label="Current Password (only if changing password)">
            <input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className={inputClass}
            />
          </FormField>

          <FormField label="New Password">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Leave blank to keep current password"
              className={inputClass}
            />
          </FormField>

          <Button type="submit" loading={saving}>
            Save Changes
          </Button>
        </form>
      </Card>

      {user?.role !== 'admin' && (
        <Card title="Account Deactivation" subtitle="Deactivating disables login until an admin reactivates your account.">
          <Button variant="danger" onClick={handleDeactivate}>
            Deactivate My Account
          </Button>
        </Card>
      )}
    </div>
  );
};

export default AccountSettingsPage;
