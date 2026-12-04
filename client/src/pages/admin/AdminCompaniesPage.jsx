import { useCallback, useEffect, useState } from 'react';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';

const AdminCompaniesPage = () => {
  const { showToast } = useToast();
  const [companies, setCompanies] = useState([]);
  const [filter, setFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter ? { verificationStatus: filter } : {};
      const res = await fetchClient.get('/admin/companies', { params });
      setCompanies(res.data.data.companies || []);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  const handleVerify = async (companyId, verificationStatus) => {
    const remarks =
      verificationStatus === 'rejected'
        ? window.prompt('Optional rejection remarks:') || ''
        : '';
    try {
      await fetchClient.patch(`/admin/companies/${companyId}/verify`, {
        verificationStatus,
        remarks
      });
      showToast(`Company marked as ${verificationStatus}.`, 'success');
      fetchCompanies();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  return (
    <div className="stack-6">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <h1 className="fs-3 fw-bold text-dark">Company Verification</h1>
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          className="rounded-3 border border-secondary px-3 py-2 small bg-white"
        >
          <option value="">All Companies</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <ErrorBanner message={error} onRetry={fetchCompanies} />

      {loading ? (
        <LoadingSpinner label="Loading companies..." />
      ) : companies.length === 0 ? (
        <Card>
          <p className="small text-secondary text-center py-4">No companies found.</p>
        </Card>
      ) : (
        <div className="stack-4">
          {companies.map((c) => (
            <Card key={c._id}>
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-4">
                <div className="stack-1 width-limit-2xl">
                  <div className="d-flex align-items-center gap-2">
                    <h3 className=" fw-semibold text-dark">{c.name}</h3>
                    <Badge status={c.verificationStatus}>{c.verificationStatus}</Badge>
                  </div>
                  <p className="small text-secondary">
                    {c.industry} • {c.location} • Recruiter: {c.recruiterId?.name} (
                    {c.recruiterId?.email})
                  </p>
                  <p className="small text-secondary pt-1">{c.description}</p>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {c.verificationStatus !== 'approved' && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleVerify(c._id, 'approved')}
                    >
                      Approve
                    </Button>
                  )}
                  {c.verificationStatus !== 'rejected' && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleVerify(c._id, 'rejected')}
                    >
                      Reject
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminCompaniesPage;
