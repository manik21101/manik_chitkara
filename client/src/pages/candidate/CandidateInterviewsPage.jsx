import { useEffect, useState } from 'react';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';
import EmptyState from '../../components/common/EmptyState';

const CandidateInterviewsPage = () => {
  const { showToast } = useToast();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchInterviews = async () => {
      setLoading(true);
      try {
        const res = await fetchClient.get('/interviews/my');
        setInterviews(res.data.data.interviews || []);
      } catch (err) {
        setError(getErrorMessage(err));
      } finally {
        setLoading(false);
      }
    };
    fetchInterviews();
  }, []);

  const handleDownloadIcs = async (interviewId, roundNumber) => {
    try {
      const res = await fetchClient.get(`/interviews/${interviewId}/ics`, {
        responseType: 'blob'
      });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement('a');
      a.href = url;
      a.download = `interview-round-${roundNumber}.ics`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading interview schedule..." />;
  if (error) return <ErrorBanner message={error} />;

  return (
    <div className="stack-6">
      <h1 className="fs-3 fw-bold text-dark">Interview Calendar &amp; Schedule</h1>

      {interviews.length === 0 ? (
        <EmptyState
          title="No interviews scheduled yet"
          description="When recruiters schedule interviews for your applications, they will appear here."
        />
      ) : (
        <div className="layout-grid layout-grid-1 layout-grid-md-2 gap-5">
          {interviews.map((iv) => (
            <Card
              key={iv._id}
              title={`${iv.jobId?.title || 'Role'} — ${iv.roundName}`}
              subtitle={`${iv.jobId?.companyId?.name || 'Company'} • Round ${iv.roundNumber}`}
              actions={<Badge status={iv.status}>{iv.status}</Badge>}
            >
              <div className="stack-2 small text-secondary">
                <p>
                  <strong>Date &amp; Time:</strong> {new Date(iv.date).toLocaleDateString()} at{' '}
                  {iv.time}
                </p>
                <p>
                  <strong>Mode:</strong> {iv.interviewType}
                </p>
                <p>
                  <strong>Interviewer:</strong> {iv.interviewerName}
                </p>
                <p className="break-all">
                  <strong>Location / Link:</strong> {iv.meetingLink}
                </p>
                {iv.notes && (
                  <p className="small text-secondary bg-light p-2 rounded border border-secondary-subtle">
                    {iv.notes}
                  </p>
                )}

                <div className="d-flex flex-wrap gap-2 pt-3">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleDownloadIcs(iv._id, iv.roundNumber)}
                  >
                    Download .ICS Invite
                  </Button>
                  {iv.googleCalendarUrl && (
                    <a
                      href={iv.googleCalendarUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="d-inline-flex align-items-center px-3 py-2 small fw-medium rounded-3 border border-secondary text-primary hover-bg-primary-subtle"
                    >
                      Add to Google Calendar ↗
                    </a>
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

export default CandidateInterviewsPage;
