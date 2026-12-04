import { useCallback, useEffect, useState } from 'react';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FormField, { inputClass } from '../../components/common/FormField';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const RecruiterInterviewsPage = () => {
  const { showToast } = useToast();
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editIv, setEditIv] = useState(null);
  const [editForm, setEditForm] = useState({
    date: '',
    time: '',
    meetingLink: '',
    status: 'Rescheduled'
  });

  const [evalIv, setEvalIv] = useState(null);
  const [scorecard, setScorecard] = useState({
    technicalKnowledge: 24,
    problemSolving: 20,
    communication: 16,
    practicalSkills: 12,
    confidenceApproach: 8,
    comments: '',
    recommendation: 'Hire',
    shareWithCandidate: true
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchInterviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchClient.get('/interviews/my');
      setInterviews(res.data.data.interviews || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchInterviews();
  }, [fetchInterviews]);

  const totalScore =
    Number(scorecard.technicalKnowledge || 0) +
    Number(scorecard.problemSolving || 0) +
    Number(scorecard.communication || 0) +
    Number(scorecard.practicalSkills || 0) +
    Number(scorecard.confidenceApproach || 0);

  const handleUpdateInterview = async (e) => {
    e.preventDefault();
    if (!editIv) return;
    setSubmitting(true);
    try {
      await fetchClient.patch(`/interviews/${editIv._id}`, editForm);
      setEditIv(null);
      showToast('Interview updated.', 'success');
      fetchInterviews();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelInterview = async (id) => {
    if (!window.confirm('Cancel this interview?')) return;
    try {
      await fetchClient.patch(`/interviews/${id}`, { status: 'Cancelled' });
      showToast('Interview cancelled.', 'info');
      fetchInterviews();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleSubmitEvaluation = async (e) => {
    e.preventDefault();
    if (!evalIv) return;
    setSubmitting(true);
    try {
      await fetchClient.post('/feedback', {
        interviewId: evalIv._id,
        ratings: {
          technicalKnowledge: Number(scorecard.technicalKnowledge),
          problemSolving: Number(scorecard.problemSolving),
          communication: Number(scorecard.communication),
          practicalSkills: Number(scorecard.practicalSkills),
          confidenceApproach: Number(scorecard.confidenceApproach)
        },
        comments: scorecard.comments,
        recommendation: scorecard.recommendation,
        shareWithCandidate: scorecard.shareWithCandidate
      });
      setEvalIv(null);
      showToast('Interview evaluation scorecard saved!', 'success');
      fetchInterviews();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading interviews..." />;

  return (
    <div className="stack-6">
      <h1 className="fs-3 fw-bold text-dark">Interviews &amp; Evaluation Scorecards</h1>

      {interviews.length === 0 ? (
        <EmptyState
          title="No interviews scheduled yet"
          description="Go to Applicants & Pipeline to schedule interviews for shortlisted candidates."
        />
      ) : (
        <div className="stack-4">
          {interviews.map((iv) => (
            <Card key={iv._id}>
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-4">
                <div className="stack-1 small">
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <h3 className=" fw-semibold text-dark">
                      {iv.candidateId?.name} — {iv.jobId?.title}
                    </h3>
                    <Badge status={iv.status}>{iv.status}</Badge>
                  </div>
                  <p className="small text-secondary">
                    Round {iv.roundNumber}: {iv.roundName} • Interviewer: {iv.interviewerName}
                  </p>
                  <p className="small text-secondary">
                    {new Date(iv.date).toLocaleDateString()} at {iv.time} ({iv.interviewType}) •{' '}
                    {iv.meetingLink}
                  </p>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => {
                      setEditIv(iv);
                      setEditForm({
                        date: new Date(iv.date).toISOString().split('T')[0],
                        time: iv.time,
                        meetingLink: iv.meetingLink,
                        status: 'Rescheduled'
                      });
                    }}
                  >
                    Reschedule
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      setEvalIv(iv);
                      setScorecard((p) => ({ ...p, comments: '' }));
                    }}
                  >
                    Evaluate (Scorecard)
                  </Button>
                  {iv.status !== 'Cancelled' && (
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleCancelInterview(iv._id)}
                    >
                      Cancel
                    </Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(editIv)}
        onClose={() => setEditIv(null)}
        title="Reschedule Interview"
      >
        <form onSubmit={handleUpdateInterview} className="stack-4">
          <FormField label="New Date" required>
            <input
              type="date"
              value={editForm.date}
              onChange={(e) => setEditForm((p) => ({ ...p, date: e.target.value }))}
              className={inputClass}
              required
            />
          </FormField>
          <FormField label="New Time" required>
            <input
              type="time"
              value={editForm.time}
              onChange={(e) => setEditForm((p) => ({ ...p, time: e.target.value }))}
              className={inputClass}
              required
            />
          </FormField>
          <FormField label="Meeting Link / Location" required>
            <input
              type="text"
              value={editForm.meetingLink}
              onChange={(e) => setEditForm((p) => ({ ...p, meetingLink: e.target.value }))}
              className={inputClass}
              required
            />
          </FormField>
          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" onClick={() => setEditIv(null)}>
              Close
            </Button>
            <Button type="submit" loading={submitting}>
              Save Schedule
            </Button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(evalIv)}
        onClose={() => setEvalIv(null)}
        title={`Interview Scorecard — ${evalIv?.candidateId?.name || ''}`}
        maxWidth="width-limit-xl"
      >
        <form onSubmit={handleSubmitEvaluation} className="stack-4">
          <div className="p-3 rounded-3 bg-primary-subtle border border-primary-subtle d-flex align-items-center justify-content-between small">
            <span className="fw-semibold text-primary-emphasis">Calculated Total Score</span>
            <span className="fs-5 fw-bold text-primary">{totalScore} / 100</span>
          </div>

          <div className="layout-grid layout-grid-1 layout-grid-sm-2 gap-3">
            <FormField label="Technical Knowledge (0–30)" required>
              <input
                type="number"
                min="0"
                max="30"
                value={scorecard.technicalKnowledge}
                onChange={(e) =>
                  setScorecard((p) => ({ ...p, technicalKnowledge: e.target.value }))
                }
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Problem Solving (0–25)" required>
              <input
                type="number"
                min="0"
                max="25"
                value={scorecard.problemSolving}
                onChange={(e) => setScorecard((p) => ({ ...p, problemSolving: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Communication (0–20)" required>
              <input
                type="number"
                min="0"
                max="20"
                value={scorecard.communication}
                onChange={(e) => setScorecard((p) => ({ ...p, communication: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Practical Skills (0–15)" required>
              <input
                type="number"
                min="0"
                max="15"
                value={scorecard.practicalSkills}
                onChange={(e) => setScorecard((p) => ({ ...p, practicalSkills: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Confidence & Approach (0–10)" required>
              <input
                type="number"
                min="0"
                max="10"
                value={scorecard.confidenceApproach}
                onChange={(e) =>
                  setScorecard((p) => ({ ...p, confidenceApproach: e.target.value }))
                }
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Recommendation" required>
              <select
                value={scorecard.recommendation}
                onChange={(e) => setScorecard((p) => ({ ...p, recommendation: e.target.value }))}
                className={inputClass}
              >
                <option value="Strong Hire">Strong Hire</option>
                <option value="Hire">Hire</option>
                <option value="Hold">Hold</option>
                <option value="No Hire">No Hire</option>
              </select>
            </FormField>
          </div>

          <FormField label="Evaluation Remarks" required>
            <textarea
              rows={3}
              value={scorecard.comments}
              onChange={(e) => setScorecard((p) => ({ ...p, comments: e.target.value }))}
              placeholder="Summarize candidate strengths, areas to probe, and hiring rationale..."
              className={inputClass}
              required
            />
          </FormField>

          <label className="d-flex align-items-center gap-2 small text-secondary ">
            <input
              type="checkbox"
              checked={scorecard.shareWithCandidate}
              onChange={(e) =>
                setScorecard((p) => ({ ...p, shareWithCandidate: e.target.checked }))
              }
            />
            Share feedback remarks and score with the candidate
          </label>

          <div className="d-flex justify-content-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setEvalIv(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Scorecard
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default RecruiterInterviewsPage;
