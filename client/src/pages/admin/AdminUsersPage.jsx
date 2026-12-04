import { useCallback, useEffect, useState } from 'react';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import DataTable from '../../components/common/DataTable';
import { inputClass } from '../../components/common/FormField';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';

const AdminUsersPage = () => {
  const { showToast } = useToast();
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (role) params.role = role;
      if (status) params.status = status;
      if (search) params.search = search;
      const res = await fetchClient.get('/admin/users', { params });
      setUsers(res.data.data.users || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [role, status, search]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleStatusChange = async (userId, nextStatus) => {
    try {
      await fetchClient.patch(`/admin/users/${userId}/status`, { status: nextStatus });
      showToast(`User status updated to ${nextStatus}.`, 'success');
      fetchUsers();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'User',
      render: (row) => (
        <div>
          <p className="fw-semibold text-dark">{row.name}</p>
          <p className="small text-secondary">{row.email}</p>
        </div>
      )
    },
    {
      key: 'role',
      label: 'Role',
      render: (row) => <Badge variant="info">{row.role}</Badge>
    },
    {
      key: 'status',
      label: 'Account Status',
      render: (row) => <Badge status={row.status}>{row.status}</Badge>
    },
    {
      key: 'createdAt',
      label: 'Joined',
      render: (row) => new Date(row.createdAt).toLocaleDateString()
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) =>
        row.role === 'admin' ? (
          <span className="small text-secondary">Protected Admin</span>
        ) : (
          <select
            value={row.status}
            onChange={(e) => handleStatusChange(row._id, e.target.value)}
            className="rounded-3 border border-secondary px-2 py-1 small bg-white"
          >
            <option value="active">active</option>
            <option value="suspended">suspended</option>
            <option value="deactivated">deactivated</option>
          </select>
        )
    }
  ];

  return (
    <div className="stack-6">
      <h1 className="fs-3 fw-bold text-dark">User Management</h1>

      <Card>
        <div className="layout-grid layout-grid-1 layout-grid-sm-3 gap-3">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name or email..."
            className={inputClass}
          />
          <select value={role} onChange={(e) => setRole(e.target.value)} className={inputClass}>
            <option value="">All Roles</option>
            <option value="candidate">Candidate</option>
            <option value="recruiter">Recruiter</option>
            <option value="admin">Admin</option>
          </select>
          <select value={status} onChange={(e) => setStatus(e.target.value)} className={inputClass}>
            <option value="">All Statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
            <option value="deactivated">Deactivated</option>
          </select>
        </div>
      </Card>

      <ErrorBanner message={error} onRetry={fetchUsers} />

      {loading ? (
        <LoadingSpinner label="Loading users..." />
      ) : (
        <Card>
          <DataTable columns={columns} data={users} emptyMessage="No users match your filters." />
        </Card>
      )}
    </div>
  );
};

export default AdminUsersPage;
