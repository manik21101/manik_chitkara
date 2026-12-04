import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import {
  setApplicationsError,
  setApplicationsLoading,
  setMyApplications
} from '../../store/slices/applicationsSlice';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';
import EmptyState from '../../components/common/EmptyState';

const CandidateApplicationsPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { myApplications, loading, error } = useSelector((state) => state.applications);

  const [selectedApp, setSelectedApp] = useState(null);
  const [offerData, setOfferData] = useState(null);
  const [offerOpen, setOfferOpen] = useState(false);

  const fetchApplications = useCallback(async () => {
    dispatch(setApplicationsLoading(true));
    try {
      const res = await fetchClient.get('/applications/my');
      dispatch(setMyApplications(res.data.data.applications));
    } catch (err) {
      dispatch(setApplicationsError(getErrorMessage(err)));
    }
  }, [dispatch]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleOpenOfferLetter = async (applicationId) => {
    try {
      const res = await fetchClient.get(`/applications/${applicationId}/offer-letter`);
      setOfferData(res.data.data.offer);
      setOfferOpen(true);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDownloadOfferHtml = () => {
    if (!offerData) return;
    const html = `<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Offer Letter - ${offerData.roleTitle}</title></head>
<body style="font-family: Arial, sans-serif; max-width: 720px; margin: 40px auto; line-height: 1.6; color: #1e293b;">
  <h1>Offer of Employment</h1>
  <p><strong>Reference:</strong> ${offerData.referenceNumber}</p>
  <p><strong>Date:</strong> ${new Date(offerData.issueDate).toLocaleDateString()}</p>
  <hr />
  <p>Dear <strong>${offerData.candidateName}</strong>,</p>
  <p>We are pleased to extend an offer of employment for the position of <strong>${offerData.roleTitle}</strong> (${offerData.jobType}) at <strong>${offerData.company?.name || 'Company'}</strong> (${offerData.location}).</p>
  <p><strong>Compensation Range:</strong> ${offerData.salaryRange?.currency || 'INR'} ${Number(offerData.salaryRange?.min || 0).toLocaleString()} - ${Number(offerData.salaryRange?.max || 0).toLocaleString()} per annum</p>
  ${offerData.remarks ? `<p><strong>Remarks:</strong> ${offerData.remarks}</p>` : ''}
  <p>Sincerely,<br/><strong>${offerData.recruiter?.name || 'Hiring Team'}</strong><br/>${offerData.company?.name || ''}</p>
</body>
</html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Offer-Letter-${offerData.referenceNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner label="Loading your applications..." />;
  if (error) return <ErrorBanner message={error} onRetry={fetchApplications} />;

  return (
    <div className="stack-6">
      <h1 className="fs-3 fw-bold text-dark">My Applications &amp; Status Tracking</h1>

      {myApplications.length === 0 ? (
        <EmptyState
          title="No applications submitted yet"
          description="Explore open positions and submit your first application."
          action={
            <Link to="/jobs">
              <Button>Find Jobs</Button>
            </Link>
          }
        />
      ) : (
        <div className="stack-4">
          {myApplications.map((app) => (
            <Card key={app._id}>
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-4">
                <div className="stack-1">
                  <Link
                    to={`/jobs/${app.jobId?._id}`}
                    className="fs-5 fw-semibold text-dark hover-text-primary"
                  >
                    {app.jobId?.title || 'Job Opening'}
                  </Link>
                  <p className="small text-secondary">
                    {app.jobId?.companyId?.name} • {app.jobId?.location} • {app.jobId?.jobType}
                  </p>
                  <p className="small text-secondary">
                    Applied on {new Date(app.appliedAt).toLocaleDateString()} • Last updated{' '}
                    {new Date(app.lastUpdated).toLocaleDateString()}
                  </p>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <Badge status={app.status}>{app.status}</Badge>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setSelectedApp(app)}
                  >
                    Timeline &amp; Feedback
                  </Button>
                  {app.status === 'Selected' && (
                    <Button
                      variant="success"
                      size="sm"
                      onClick={() => handleOpenOfferLetter(app._id)}
                    >
                      Offer Letter
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedApp)}
        onClose={() => setSelectedApp(null)}
        title="Application History & Shared Feedback"
        maxWidth="width-limit-xl"
      >
        {selectedApp && (
          <div className="stack-4 small">
            <div>
              <h4 className="fw-semibold text-dark mb-2">Status History</h4>
              <div className="stack-2 border-start border-2 border-primary-subtle ps-4">
                {(selectedApp.statusHistory || []).map((entry, idx) => (
                  <div key={entry._id || idx} className="stack-quarter">
                    <div className="d-flex align-items-center gap-2">
                      <Badge status={entry.status}>{entry.status}</Badge>
                      <span className="small text-secondary">
                        {new Date(entry.updatedAt).toLocaleString()}
                      </span>
                    </div>
                    {entry.note && <p className="small text-secondary">{entry.note}</p>}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="fw-semibold text-dark mb-2">Recruiter / Interview Feedback</h4>
              {(selectedApp.sharedFeedback || []).length === 0 ? (
                <p className="small text-secondary">No shared interview feedback yet.</p>
              ) : (
                <div className="stack-3">
                  {selectedApp.sharedFeedback.map((fb) => (
                    <div key={fb._id} className="p-3 rounded-3 bg-light border border-secondary-subtle stack-1">
                      <div className="d-flex align-items-center justify-content-between">
                        <span className="fw-medium text-dark">
                          {fb.interviewId?.roundName || 'Interview'} • {fb.interviewerName}
                        </span>
                        <Badge variant="info">Score: {fb.totalScore}/100</Badge>
                      </div>
                      <p className="small text-secondary">{fb.comments}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={offerOpen}
        onClose={() => setOfferOpen(false)}
        title="Official Offer Letter"
        maxWidth="width-limit-2xl"
      >
        {offerData && (
          <div className="stack-4 small text-dark">
            <div className="p-4 rounded-3 border border-secondary-subtle bg-light stack-4">
              <div className="d-flex justify-content-between align-items-start border-bottom border-secondary-subtle pb-3">
                <div>
                  <h2 className="fs-4 fw-bold text-dark">{offerData.company?.name}</h2>
                  <p className="small text-secondary">
                    {offerData.company?.location} • {offerData.company?.industry}
                  </p>
                </div>
                <div className="text-end small text-secondary">
                  <p>Ref: {offerData.referenceNumber}</p>
                  <p>{new Date(offerData.issueDate).toLocaleDateString()}</p>
                </div>
              </div>

              <p>
                Dear <strong>{offerData.candidateName}</strong>,
              </p>
              <p>
                Congratulations! We are pleased to offer you the position of{' '}
                <strong>{offerData.roleTitle}</strong> ({offerData.jobType}) based in{' '}
                <strong>{offerData.location}</strong>.
              </p>
              <p>
                <strong>Compensation Range:</strong> {offerData.salaryRange?.currency || 'INR'}{' '}
                {Number(offerData.salaryRange?.min || 0).toLocaleString()} –{' '}
                {Number(offerData.salaryRange?.max || 0).toLocaleString()} per annum.
              </p>
              {offerData.remarks && (
                <p>
                  <strong>Additional Notes:</strong> {offerData.remarks}
                </p>
              )}
              <p className="pt-2">
                Sincerely,
                <br />
                <strong>{offerData.recruiter?.name}</strong>
                <br />
                {offerData.company?.name}
              </p>
            </div>

            <div className="no-print d-flex justify-content-end gap-2">
              <Button variant="secondary" onClick={() => window.print()}>
                Print / Save PDF
              </Button>
              <Button onClick={handleDownloadOfferHtml}>Download Offer Letter</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CandidateApplicationsPage;
