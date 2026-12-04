import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import fetchClient, { getErrorMessage, resolveAssetUrl } from '../../api/fetchClient';
import {
  setApplicationsError,
  setApplicationsLoading,
  setJobApplications,
  updateApplicationStatusLocal
} from '../../store/slices/applicationsSlice';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FormField, { inputClass } from '../../components/common/FormField';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';

const STATUSES = [
  'Applied',
  'Under Review',
  'Shortlisted',
  'Interview Scheduled',
  'Selected',
  'Rejected'
];

const RecruiterApplicantsPage = () => {
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const { jobApplications, loading, error } = useSelector((state) => state.applications);

  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState(searchParams.get('jobId') || '');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterSkill, setFilterSkill] = useState('');
  const [filterExperience, setFilterExperience] = useState('');

  const [detailApp, setDetailApp] = useState(null);
  const [feedbackHistory, setFeedbackHistory] = useState([]);
  const [noteInput, setNoteInput] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  const [scheduleApp, setScheduleApp] = useState(null);
  const [ivForm, setIvForm] = useState({
    roundNumber: 1,
    roundName: 'Technical Round 1',
    interviewerName: '',
    interviewerEmail: '',
    date: '',
    time: '11:00',
    interviewType: 'Online',
    meetingLink: '',
    notes: ''
  });
  const [scheduling, setScheduling] = useState(false);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const res = await fetchClient.get('/jobs/my');
        const list = res.data.data.jobs || [];
        setJobs(list);
        if (!selectedJobId && list.length > 0) {
          setSelectedJobId(list[0]._id);
        }
      } catch (err) {
        showToast(getErrorMessage(err), 'error');
      }
    };
    loadJobs();
  }, [selectedJobId, showToast]);

  const fetchApplicants = useCallback(async () => {
    if (!selectedJobId) return;
    dispatch(setApplicationsLoading(true));
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      if (filterSkill) params.skill = filterSkill;
      if (filterExperience) params.experience = filterExperience;

      const res = await fetchClient.get(`/applications/job/${selectedJobId}`, { params });
      dispatch(setJobApplications(res.data.data.applications || []));
    } catch (err) {
      dispatch(setApplicationsError(getErrorMessage(err)));
    }
  }, [dispatch, selectedJobId, filterStatus, filterSkill, filterExperience]);

  useEffect(() => {
    fetchApplicants();
  }, [fetchApplicants]);

  const handleStatusChange = async (applicationId, nextStatus) => {
    try {
      await fetchClient.patch(`/applications/${applicationId}/status`, {
        status: nextStatus
      });
      dispatch(updateApplicationStatusLocal({ applicationId, status: nextStatus }));
      showToast(`Candidate moved to "${nextStatus}".`, 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const openCandidateModal = async (app) => {
    setDetailApp(app);
    try {
      const res = await fetchClient.get(`/feedback/application/${app._id}`);
      setFeedbackHistory(res.data.data.feedbacks || []);
    } catch (err) {
      setFeedbackHistory([]);
    }
  };

  const handleAddInternalNote = async (e) => {
    e.preventDefault();
    if (!noteInput.trim() || !detailApp) return;
    setSavingNote(true);
    try {
      const res = await fetchClient.patch(`/applications/${detailApp._id}/notes`, {
        note: noteInput
      });
      setDetailApp((prev) => ({
        ...prev,
        internalNotes: res.data.data.internalNotes
      }));
      setNoteInput('');
      showToast('Internal note saved.', 'success');
      fetchApplicants();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleScheduleInterview = async (e) => {
    e.preventDefault();
    if (!scheduleApp) return;
    setScheduling(true);
    try {
      await fetchClient.post('/interviews', {
        applicationId: scheduleApp._id,
        ...ivForm
      });
      dispatch(
        updateApplicationStatusLocal({
          applicationId: scheduleApp._id,
          status: 'Interview Scheduled'
        })
      );
      setScheduleApp(null);
      showToast('Interview scheduled and candidate notified!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setScheduling(false);
    }
  };

  return (
    <div className="stack-6">
      <h1 className="fs-3 fw-bold text-dark">Applicants &amp; Candidate Pipeline</h1>

      <Card>
        <div className="layout-grid layout-grid-1 layout-grid-sm-2 layout-grid-lg-4 gap-3">
          <FormField label="Select Job">
            <select
              value={selectedJobId}
              onChange={(e) => {
                setSelectedJobId(e.target.value);
                setSearchParams({ jobId: e.target.value });
              }}
              className={inputClass}
            >
              {jobs.map((j) => (
                <option key={j._id} value={j._id}>
                  {j.title} ({j.applicantCount || 0})
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Filter by Status">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className={inputClass}
            >
              <option value="">All Statuses</option>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </FormField>

          <FormField label="Filter by Skill">
            <input
              type="text"
              value={filterSkill}
              onChange={(e) => setFilterSkill(e.target.value)}
              placeholder="e.g. React, MongoDB"
              className={inputClass}
            />
          </FormField>

          <FormField label="Filter by Experience">
            <select
              value={filterExperience}
              onChange={(e) => setFilterExperience(e.target.value)}
              className={inputClass}
            >
              <option value="">All Experience</option>
              <option value="fresher">Fresher (No prior roles)</option>
              <option value="experienced">Experienced (1+ roles)</option>
            </select>
          </FormField>
        </div>
      </Card>

      <ErrorBanner message={error} onRetry={fetchApplicants} />

      {loading ? (
        <LoadingSpinner label="Loading applicants..." />
      ) : jobApplications.length === 0 ? (
        <Card>
          <p className="small text-secondary text-center py-4">
            No applicants match the selected job and filters.
          </p>
        </Card>
      ) : (
        <div className="stack-4">
          {jobApplications.map((app) => (
            <Card key={app._id}>
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-4">
                <div className="stack-1.5">
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <h3 className=" fw-semibold text-dark">
                      {app.candidateId?.name}
                    </h3>
                    <Badge status={app.status}>{app.status}</Badge>
                    {app.matchInfo && (
                      <Badge variant="info" title={app.matchInfo.disclaimer}>
                        Skill Overlap: {app.matchInfo.matchPercentage}%
                      </Badge>
                    )}
                  </div>
                  <p className="small text-secondary">
                    {app.candidateId?.email} • {app.candidateProfile?.location || 'Location N/A'} •
                    Applied {new Date(app.appliedAt).toLocaleDateString()}
                  </p>
                  <div className="d-flex flex-wrap gap-2 pt-1">
                    {(app.candidateProfile?.skills || []).slice(0, 6).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 small rounded bg-light text-secondary"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <select
                    value={app.status}
                    onChange={(e) => handleStatusChange(app._id, e.target.value)}
                    className="rounded-3 border border-secondary px-2 py-2 small fw-medium bg-white"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>

                  <Button variant="secondary" size="sm" onClick={() => openCandidateModal(app)}>
                    Profile &amp; Notes
                  </Button>

                  <Button
                    size="sm"
                    onClick={() => {
                      setScheduleApp(app);
                      setIvForm({
                        roundNumber: 1,
                        roundName: 'Technical Round 1',
                        interviewerName: '',
                        interviewerEmail: '',
                        date: '',
                        time: '11:00',
                        interviewType: 'Online',
                        meetingLink: '',
                        notes: ''
                      });
                    }}
                  >
                    Schedule Interview
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(detailApp)}
        onClose={() => setDetailApp(null)}
        title={`Candidate Details — ${detailApp?.candidateId?.name || ''}`}
        maxWidth="width-limit-2xl"
      >
        {detailApp && (
          <div className="stack-4 small">
            <div className="d-flex flex-wrap align-items-center justify-content-between gap-3 p-3 rounded-3 bg-light border border-secondary-subtle">
              <div>
                <p className="fw-semibold text-dark">
                  {detailApp.candidateProfile?.headline || 'Candidate Profile'}
                </p>
                <p className="small text-secondary">
                  {detailApp.candidateId?.email} • {detailApp.candidateProfile?.phone || 'No phone'}
                </p>
              </div>
              {detailApp.resume?.path && (
                <a
                  href={resolveAssetUrl(detailApp.resume.path)}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-2 rounded-3 bg-primary text-white small fw-medium hover-bg-brand"
                >
                  Open Submitted Resume (PDF)
                </a>
              )}
            </div>

            {detailApp.coverNote && (
              <div>
                <h4 className="fw-semibold text-dark mb-1">Cover Note</h4>
                <p className="small text-secondary bg-light p-3 rounded border border-secondary-subtle">
                  {detailApp.coverNote}
                </p>
              </div>
            )}

            <div className="layout-grid layout-grid-1 layout-grid-sm-2 gap-4">
              <div>
                <h4 className="fw-semibold text-dark mb-1">Work Experience</h4>
                {(detailApp.candidateProfile?.experience || []).length === 0 ? (
                  <p className="small text-secondary">None listed</p>
                ) : (
                  <ul className="stack-2 small">
                    {detailApp.candidateProfile.experience.map((exp, i) => (
                      <li key={exp._id || i} className="p-2 rounded bg-light border border-light">
                        <p className="fw-semibold">{exp.title}</p>
                        <p className="text-secondary">
                          {exp.company} ({exp.startDate} – {exp.endDate || 'Present'})
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <div>
                <h4 className="fw-semibold text-dark mb-1">Education</h4>
                {(detailApp.candidateProfile?.education || []).length === 0 ? (
                  <p className="small text-secondary">None listed</p>
                ) : (
                  <ul className="stack-2 small">
                    {detailApp.candidateProfile.education.map((edu, i) => (
                      <li key={edu._id || i} className="p-2 rounded bg-light border border-light">
                        <p className="fw-semibold">
                          {edu.degree} {edu.fieldOfStudy}
                        </p>
                        <p className="text-secondary">
                          {edu.institution} ({edu.startYear} – {edu.endYear})
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>

            <div>
              <h4 className="fw-semibold text-dark mb-2">Interview Feedback History</h4>
              {feedbackHistory.length === 0 ? (
                <p className="small text-secondary">No interview evaluations recorded yet.</p>
              ) : (
                <div className="stack-2">
                  {feedbackHistory.map((fb) => (
                    <div key={fb._id} className="p-3 rounded-3 bg-light border border-secondary-subtle small">
                      <div className="d-flex align-items-center justify-content-between fw-semibold">
                        <span>
                          {fb.interviewId?.roundName || 'Interview'} • {fb.interviewerName}
                        </span>
                        <span>
                          {fb.totalScore}/100 ({fb.recommendation})
                        </span>
                      </div>
                      <p className="text-secondary mt-1">{fb.comments}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h4 className="fw-semibold text-dark mb-2">Internal Recruiter Notes</h4>
              <div className="stack-2 mb-3 max-height-36 overflow-y-auto">
                {(detailApp.internalNotes || []).map((n, idx) => (
                  <div key={n._id || idx} className="p-3 rounded bg-warning-subtle border border-warning-subtle small">
                    <p className="text-dark">{n.note}</p>
                    <p className="font-11 text-secondary mt-1">
                      {n.createdBy?.name || 'Recruiter'} • {new Date(n.createdAt).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
              <form onSubmit={handleAddInternalNote} className="d-flex gap-2">
                <input
                  type="text"
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Add an internal note (d-none from candidate)..."
                  className={inputClass}
                />
                <Button type="submit" size="sm" loading={savingNote}>
                  Add Note
                </Button>
              </form>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(scheduleApp)}
        onClose={() => setScheduleApp(null)}
        title={`Schedule Interview — ${scheduleApp?.candidateId?.name || ''}`}
      >
        <form onSubmit={handleScheduleInterview} className="stack-3">
          <div className="layout-grid layout-grid-2 gap-3">
            <FormField label="Round Number" required>
              <input
                type="number"
                min="1"
                value={ivForm.roundNumber}
                onChange={(e) => setIvForm((p) => ({ ...p, roundNumber: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Round Name" required>
              <input
                type="text"
                value={ivForm.roundName}
                onChange={(e) => setIvForm((p) => ({ ...p, roundName: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
          </div>

          <div className="layout-grid layout-grid-2 gap-3">
            <FormField label="Interviewer Name" required>
              <input
                type="text"
                value={ivForm.interviewerName}
                onChange={(e) => setIvForm((p) => ({ ...p, interviewerName: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Interviewer Email">
              <input
                type="email"
                value={ivForm.interviewerEmail}
                onChange={(e) => setIvForm((p) => ({ ...p, interviewerEmail: e.target.value }))}
                className={inputClass}
              />
            </FormField>
          </div>

          <div className="layout-grid layout-grid-2 gap-3">
            <FormField label="Date" required>
              <input
                type="date"
                value={ivForm.date}
                onChange={(e) => setIvForm((p) => ({ ...p, date: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Time" required>
              <input
                type="time"
                value={ivForm.time}
                onChange={(e) => setIvForm((p) => ({ ...p, time: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
          </div>

          <FormField label="Interview Mode" required>
            <select
              value={ivForm.interviewType}
              onChange={(e) => setIvForm((p) => ({ ...p, interviewType: e.target.value }))}
              className={inputClass}
            >
              <option value="Online">Online</option>
              <option value="In-Person">In-Person</option>
              <option value="Phone">Phone</option>
            </select>
          </FormField>

          <FormField label="Meeting Link / Office Location" required>
            <input
              type="text"
              value={ivForm.meetingLink}
              onChange={(e) => setIvForm((p) => ({ ...p, meetingLink: e.target.value }))}
              placeholder="https://meet.google.com/... or Office Room 3B"
              className={inputClass}
              required
            />
          </FormField>

          <FormField label="Interview Notes">
            <textarea
              rows={2}
              value={ivForm.notes}
              onChange={(e) => setIvForm((p) => ({ ...p, notes: e.target.value }))}
              className={inputClass}
            />
          </FormField>

          <div className="d-flex justify-content-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setScheduleApp(null)}>
              Cancel
            </Button>
            <Button type="submit" loading={scheduling}>
              Schedule Interview
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default RecruiterApplicantsPage;
