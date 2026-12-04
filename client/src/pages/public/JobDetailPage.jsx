import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import fetchClient, { getErrorMessage, resolveAssetUrl } from '../../api/fetchClient';
import { markJobAppliedLocal } from '../../store/slices/jobsSlice';
import { useToast } from '../../context/ToastContext';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorBanner from '../../components/common/ErrorBanner';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Card from '../../components/common/Card';
import Modal from '../../components/common/Modal';
import FormField, { inputClass } from '../../components/common/FormField';

const JobDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { showToast } = useToast();
  const { user, token } = useSelector((state) => state.auth);

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [applyOpen, setApplyOpen] = useState(false);
  const [savedResume, setSavedResume] = useState(null);
  const [resumeChoice, setResumeChoice] = useState('saved');
  const [newResumeFile, setNewResumeFile] = useState(null);
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState('');
  const [reportDescription, setReportDescription] = useState('');
  const [reporting, setReporting] = useState(false);

  const fetchJob = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await fetchClient.get(`/jobs/${id}`);
      setJob(res.data.data.job);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to load job details.'));
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchJob();
  }, [fetchJob]);

  const openApplyModal = async () => {
    if (!token || !user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'candidate') {
      showToast('Only candidate accounts can apply for jobs.', 'warning');
      return;
    }
    try {
      const res = await fetchClient.get('/candidate/profile');
      const resume = res.data.data.profile?.resume;
      if (resume && resume.path) {
        setSavedResume(resume);
        setResumeChoice('saved');
      } else {
        setSavedResume(null);
        setResumeChoice('upload');
      }
    } catch (err) {
      setSavedResume(null);
      setResumeChoice('upload');
    }
    setApplyOpen(true);
  };

  const handleToggleSave = async () => {
    if (!token || user?.role !== 'candidate') {
      showToast('Log in as a candidate to save jobs.', 'warning');
      return;
    }
    try {
      if (job.isSaved) {
        await fetchClient.delete(`/saved-jobs/${job._id}`);
        setJob((prev) => ({ ...prev, isSaved: false }));
        showToast('Removed from saved jobs.', 'info');
      } else {
        await fetchClient.post(`/saved-jobs/${job._id}`);
        setJob((prev) => ({ ...prev, isSaved: true }));
        showToast('Job saved to wishlist.', 'success');
      }
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    if (resumeChoice === 'upload' && !newResumeFile) {
      showToast('Please select a PDF resume file to upload.', 'warning');
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('jobId', job._id);
      formData.append('coverNote', coverNote);
      if (resumeChoice === 'upload' && newResumeFile) {
        formData.append('resume', newResumeFile);
      }

      await fetchClient.post('/applications', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      dispatch(markJobAppliedLocal(job._id));
      setJob((prev) => ({
        ...prev,
        hasApplied: true,
        applicantCount: (prev.applicantCount || 0) + 1
      }));
      setApplyOpen(false);
      setCoverNote('');
      setNewResumeFile(null);
      showToast('Application submitted and confirmed!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err, 'Failed to submit application.'), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReportSubmit = async (e) => {
    e.preventDefault();
    if (!reportReason.trim()) {
      showToast('Please provide a reason for reporting.', 'warning');
      return;
    }
    setReporting(true);
    try {
      await fetchClient.post('/reports', {
        entityType: 'job',
        entityId: job._id,
        reason: reportReason,
        description: reportDescription
      });
      setReportOpen(false);
      setReportReason('');
      setReportDescription('');
      showToast('Report submitted for admin review.', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setReporting(false);
    }
  };

  if (loading) return <LoadingSpinner label="Loading job details..." />;
  if (error) {
    return (
      <div className="page-container-narrow mx-auto px-3 py-4">
        <ErrorBanner message={error} onRetry={fetchJob} />
      </div>
    );
  }
  if (!job) return null;

  const isExpired = new Date(job.deadline) < new Date();
  const canApply = job.status === 'open' && !isExpired && !job.hasApplied;

  return (
    <div className="page-container mx-auto px-3 px-sm-4 px-lg-4 py-4 stack-6">
      <Link to="/jobs" className="small fw-medium text-primary hover-text-primary">
        ← Back to all jobs
      </Link>

      <div className="bg-white rounded-3 border border-secondary-subtle p-4 shadow-sm stack-4">
        <div className="d-flex flex-wrap align-items-start justify-content-between gap-4">
          <div className="d-flex align-items-center gap-4">
            {job.companyId?.logo ? (
              <img
                src={resolveAssetUrl(job.companyId.logo)}
                alt={job.companyId.name}
                className="width-14 height-14 rounded-3 object-cover border border-secondary-subtle"
              />
            ) : (
              <div className="width-14 height-14 rounded-3 hs-company-monogram fw-bold fs-4 d-flex align-items-center justify-content-center shadow-sm">
                {job.companyId?.name?.charAt(0) || 'C'}
              </div>
            )}
            <div>
              <h1 className="fs-3 fw-bold text-dark">{job.title}</h1>
              <div className="d-flex flex-wrap align-items-center gap-2 small text-secondary mt-1">
                <Link
                  to={job.companyId?._id ? `/companies/${job.companyId._id}` : '#'}
                  className="fw-medium text-primary hover-underline"
                >
                  {job.companyId?.name}
                </Link>
                <span>•</span>
                <span>{job.location}</span>
                <span>•</span>
                <span>{job.applicantCount || 0} applicants</span>
              </div>
            </div>
          </div>

          <div className="d-flex flex-wrap align-items-center gap-2">
            {(!user || user.role === 'candidate') && (
              <>
                <Button variant="secondary" onClick={handleToggleSave}>
                  {job.isSaved ? 'Saved' : 'Save Job'}
                </Button>
                {job.hasApplied ? (
                  <Badge variant="success" className="px-3 py-2 small">
                    Already Applied
                  </Badge>
                ) : (
                  <Button onClick={openApplyModal} disabled={!canApply}>
                    {isExpired
                      ? 'Deadline Passed'
                      : job.status !== 'open'
                      ? 'Position Closed'
                      : 'Apply Now'}
                  </Button>
                )}
              </>
            )}
            {user && (
              <Button variant="ghost" size="sm" onClick={() => setReportOpen(true)}>
                Report Job
              </Button>
            )}
          </div>
        </div>

        <div className="layout-grid layout-grid-2 layout-grid-sm-4 gap-4 pt-4 border-top border-light small">
          <div>
            <p className="small text-secondary">Job Type</p>
            <p className="fw-semibold text-dark">{job.jobType}</p>
          </div>
          <div>
            <p className="small text-secondary">Experience</p>
            <p className="fw-semibold text-dark">{job.experience}</p>
          </div>
          <div>
            <p className="small text-secondary">Salary Range</p>
            <p className="fw-semibold text-dark">
              {job.salaryRange?.currency || 'INR'}{' '}
              {Number(job.salaryRange?.min || 0).toLocaleString()} –{' '}
              {Number(job.salaryRange?.max || 0).toLocaleString()}
            </p>
          </div>
          <div>
            <p className="small text-secondary">Vacancies / Deadline</p>
            <p className="fw-semibold text-dark">
              {job.vacancyCount} open • {new Date(job.deadline).toLocaleDateString()}
            </p>
          </div>
        </div>
      </div>

      {job.matchInfo && (
        <Card
          title={`Skill Match Breakdown: ${job.matchInfo.matchPercentage}%`}
          subtitle={job.matchInfo.disclaimer}
        >
          <div className="layout-grid layout-grid-1 layout-grid-sm-2 gap-4 small">
            <div>
              <p className="fw-semibold text-success mb-2">
                Matched Skills ({job.matchInfo.matchedSkills.length})
              </p>
              <div className="d-flex flex-wrap gap-2">
                {job.matchInfo.matchedSkills.length === 0 ? (
                  <span className="text-secondary small">None matched yet</span>
                ) : (
                  job.matchInfo.matchedSkills.map((s) => (
                    <Badge key={s} variant="success">
                      {s}
                    </Badge>
                  ))
                )}
              </div>
            </div>
            <div>
              <p className="fw-semibold text-warning mb-2">
                Missing Skills ({job.matchInfo.missingSkills.length})
              </p>
              <div className="d-flex flex-wrap gap-2">
                {job.matchInfo.missingSkills.length === 0 ? (
                  <span className="text-secondary small">All required skills matched!</span>
                ) : (
                  job.matchInfo.missingSkills.map((s) => (
                    <Badge key={s} variant="warning">
                      {s}
                    </Badge>
                  ))
                )}
              </div>
            </div>
          </div>
        </Card>
      )}

      <div className="layout-grid layout-grid-1 layout-grid-lg-3 gap-4">
        <div className="col-span-lg-2 stack-6">
          <Card title="Job Description">
            <p className="small text-secondary whitespace-pre-line lh-base">
              {job.description}
            </p>
          </Card>

          {job.responsibilities && (
            <Card title="Key Responsibilities">
              <p className="small text-secondary whitespace-pre-line lh-base">
                {job.responsibilities}
              </p>
            </Card>
          )}

          {job.qualifications && (
            <Card title="Qualifications">
              <p className="small text-secondary whitespace-pre-line lh-base">
                {job.qualifications}
              </p>
            </Card>
          )}
        </div>

        <div className="stack-6">
          <Card title="Required Skills">
            <div className="d-flex flex-wrap gap-2">
              {(job.requiredSkills || []).map((skill) => (
                <Badge key={skill} variant="info">
                  {skill}
                </Badge>
              ))}
            </div>
          </Card>

          <Card title="About the Company">
            <div className="stack-2 small text-secondary">
              <p className="fw-semibold text-dark">{job.companyId?.name}</p>
              <p className="small text-secondary">
                {job.companyId?.industry} • {job.companyId?.location}
              </p>
              <p className="line-clamp-4">{job.companyId?.description}</p>
              {job.companyId?._id && (
                <Link
                  to={`/companies/${job.companyId._id}`}
                  className="d-inline-block small fw-semibold text-primary hover-underline pt-1"
                >
                  View Company Profile →
                </Link>
              )}
            </div>
          </Card>
        </div>
      </div>

      <Modal open={applyOpen} onClose={() => setApplyOpen(false)} title={`Apply for ${job.title}`}>
        <form onSubmit={handleSubmitApplication} className="stack-4">
          <div className="stack-2">
            <p className="small fw-medium text-secondary">Select Resume (PDF)</p>
            {savedResume && (
              <label className="d-flex align-items-center gap-2 p-3 rounded-3 border border-secondary-subtle ">
                <input
                  type="radio"
                  name="resumeChoice"
                  checked={resumeChoice === 'saved'}
                  onChange={() => setResumeChoice('saved')}
                />
                <div className="small">
                  <p className="fw-medium text-dark">Use saved profile resume</p>
                  <p className="small text-secondary">{savedResume.originalName}</p>
                </div>
              </label>
            )}
            <label className="d-flex align-items-center gap-2 p-3 rounded-3 border border-secondary-subtle ">
              <input
                type="radio"
                name="resumeChoice"
                checked={resumeChoice === 'upload'}
                onChange={() => setResumeChoice('upload')}
              />
              <span className="small fw-medium text-dark">Upload a new PDF resume</span>
            </label>
            {resumeChoice === 'upload' && (
              <input
                type="file"
                accept=".pdf,application/pdf"
                onChange={(e) => setNewResumeFile(e.target.files?.[0] || null)}
                className="form-control"
              />
            )}
          </div>

          <FormField label="Cover Note (Optional)">
            <textarea
              rows={4}
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Briefly highlight why you are a strong fit for this role..."
              className={inputClass}
            />
          </FormField>

          <div className="d-flex justify-content-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setApplyOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={submitting}>
              Submit Application
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={reportOpen} onClose={() => setReportOpen(false)} title="Report Job Posting">
        <form onSubmit={handleReportSubmit} className="stack-4">
          <FormField label="Reason" required>
            <input
              type="text"
              value={reportReason}
              onChange={(e) => setReportReason(e.target.value)}
              placeholder="e.g. Misleading salary, spam, expired role"
              className={inputClass}
            />
          </FormField>
          <FormField label="Additional Details">
            <textarea
              rows={3}
              value={reportDescription}
              onChange={(e) => setReportDescription(e.target.value)}
              placeholder="Provide context for the admin team..."
              className={inputClass}
            />
          </FormField>
          <div className="d-flex justify-content-end gap-2">
            <Button variant="secondary" onClick={() => setReportOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="danger" loading={reporting}>
              Submit Report
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default JobDetailPage;
