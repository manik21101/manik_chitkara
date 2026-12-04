import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import fetchClient, { getErrorMessage } from '../../api/fetchClient';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import FormField, { inputClass } from '../../components/common/FormField';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';

const EMPTY_JOB_FORM = {
  title: '',
  description: '',
  responsibilities: '',
  qualifications: '',
  jobType: 'Full-Time',
  experience: '1-3 Years',
  minSalary: '',
  maxSalary: '',
  currency: 'INR',
  requiredSkills: '',
  location: '',
  deadline: '',
  vacancyCount: 1
};

const RecruiterJobsPage = () => {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [form, setForm] = useState(EMPTY_JOB_FORM);
  const [saving, setSaving] = useState(false);

  const fetchMyJobs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchClient.get('/jobs/my');
      setJobs(res.data.data.jobs || []);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchMyJobs();
  }, [fetchMyJobs]);

  const openCreateModal = () => {
    setEditingJobId(null);
    setForm(EMPTY_JOB_FORM);
    setModalOpen(true);
  };

  const openEditModal = (job) => {
    setEditingJobId(job._id);
    setForm({
      title: job.title || '',
      description: job.description || '',
      responsibilities: job.responsibilities || '',
      qualifications: job.qualifications || '',
      jobType: job.jobType || 'Full-Time',
      experience: job.experience || '1-3 Years',
      minSalary: job.salaryRange?.min ?? '',
      maxSalary: job.salaryRange?.max ?? '',
      currency: job.salaryRange?.currency || 'INR',
      requiredSkills: (job.requiredSkills || []).join(', '),
      location: job.location || '',
      deadline: job.deadline ? new Date(job.deadline).toISOString().split('T')[0] : '',
      vacancyCount: job.vacancyCount || 1
    });
    setModalOpen(true);
  };

  const handleSaveJob = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        title: form.title,
        description: form.description,
        responsibilities: form.responsibilities,
        qualifications: form.qualifications,
        jobType: form.jobType,
        experience: form.experience,
        salaryRange: {
          min: Number(form.minSalary),
          max: Number(form.maxSalary),
          currency: form.currency
        },
        requiredSkills: form.requiredSkills
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        location: form.location,
        deadline: form.deadline,
        vacancyCount: Number(form.vacancyCount) || 1
      };

      if (editingJobId) {
        await fetchClient.put(`/jobs/${editingJobId}`, payload);
        showToast('Job posting updated!', 'success');
      } else {
        await fetchClient.post('/jobs', payload);
        showToast('Job posted successfully!', 'success');
      }
      setModalOpen(false);
      fetchMyJobs();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleStatus = async (job) => {
    const nextStatus = job.status === 'open' ? 'closed' : 'open';
    try {
      await fetchClient.put(`/jobs/${job._id}`, { status: nextStatus });
      showToast(`Job marked as ${nextStatus}.`, 'info');
      fetchMyJobs();
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Delete this job posting permanently?')) return;
    try {
      await fetchClient.delete(`/jobs/${jobId}`);
      showToast('Job deleted.', 'info');
      setJobs((prev) => prev.filter((j) => j._id !== jobId));
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    }
  };

  if (loading) return <LoadingSpinner label="Loading your job postings..." />;

  return (
    <div className="stack-6">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <h1 className="fs-3 fw-bold text-dark">Manage Job Postings</h1>
        <Button onClick={openCreateModal}>+ Post New Job</Button>
      </div>

      {jobs.length === 0 ? (
        <EmptyState
          title="No jobs posted yet"
          description="Once your company profile is verified by an admin, create your first job opening."
          action={<Button onClick={openCreateModal}>Post a Job</Button>}
        />
      ) : (
        <div className="stack-4">
          {jobs.map((job) => (
            <Card key={job._id}>
              <div className="d-flex flex-wrap align-items-start justify-content-between gap-4">
                <div className="stack-1">
                  <div className="d-flex flex-wrap align-items-center gap-2">
                    <h3 className="fs-5 fw-semibold text-dark">{job.title}</h3>
                    <Badge status={job.status}>{job.status}</Badge>
                    <Badge status={job.moderationStatus}>Mod: {job.moderationStatus}</Badge>
                  </div>
                  <p className="small text-secondary">
                    {job.location} • {job.jobType} • {job.experience} • {job.vacancyCount} vacancies
                  </p>
                  <p className="small text-secondary">
                    Applicants: <strong>{job.applicantCount || 0}</strong> • Deadline:{' '}
                    {new Date(job.deadline).toLocaleDateString()}
                  </p>
                </div>

                <div className="d-flex flex-wrap align-items-center gap-2">
                  <Link to={`/recruiter/applicants?jobId=${job._id}`}>
                    <Button variant="secondary" size="sm">
                      View Applicants ({job.applicantCount || 0})
                    </Button>
                  </Link>
                  <Button variant="secondary" size="sm" onClick={() => openEditModal(job)}>
                    Edit
                  </Button>
                  <Button variant="secondary" size="sm" onClick={() => handleToggleStatus(job)}>
                    {job.status === 'open' ? 'Close' : 'Reopen'}
                  </Button>
                  <Button variant="danger" size="sm" onClick={() => handleDeleteJob(job._id)}>
                    Delete
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingJobId ? 'Edit Job Posting' : 'Create Job Posting'}
        maxWidth="width-limit-2xl"
      >
        <form onSubmit={handleSaveJob} className="stack-4">
          <div className="layout-grid layout-grid-1 layout-grid-sm-2 gap-3">
            <FormField label="Job Title" required>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Location" required>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm((p) => ({ ...p, location: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Job Type" required>
              <select
                value={form.jobType}
                onChange={(e) => setForm((p) => ({ ...p, jobType: e.target.value }))}
                className={inputClass}
              >
                <option value="Full-Time">Full-Time</option>
                <option value="Part-Time">Part-Time</option>
                <option value="Internship">Internship</option>
                <option value="Contract">Contract</option>
                <option value="Remote">Remote</option>
              </select>
            </FormField>
            <FormField label="Experience Level" required>
              <select
                value={form.experience}
                onChange={(e) => setForm((p) => ({ ...p, experience: e.target.value }))}
                className={inputClass}
              >
                <option value="Entry Level">Entry Level</option>
                <option value="1-3 Years">1-3 Years</option>
                <option value="3-5 Years">3-5 Years</option>
                <option value="5+ Years">5+ Years</option>
              </select>
            </FormField>
            <FormField label="Min Annual Salary" required>
              <input
                type="number"
                min="0"
                value={form.minSalary}
                onChange={(e) => setForm((p) => ({ ...p, minSalary: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Max Annual Salary" required>
              <input
                type="number"
                min="0"
                value={form.maxSalary}
                onChange={(e) => setForm((p) => ({ ...p, maxSalary: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Application Deadline" required>
              <input
                type="date"
                value={form.deadline}
                onChange={(e) => setForm((p) => ({ ...p, deadline: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
            <FormField label="Vacancy Count" required>
              <input
                type="number"
                min="1"
                value={form.vacancyCount}
                onChange={(e) => setForm((p) => ({ ...p, vacancyCount: e.target.value }))}
                className={inputClass}
                required
              />
            </FormField>
          </div>

          <FormField label="Required Skills (comma-separated)" required>
            <input
              type="text"
              value={form.requiredSkills}
              onChange={(e) => setForm((p) => ({ ...p, requiredSkills: e.target.value }))}
              placeholder="React.js, Node.js, Express.js, MongoDB"
              className={inputClass}
              required
            />
          </FormField>

          <FormField label="Job Description" required>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className={inputClass}
              required
            />
          </FormField>

          <FormField label="Responsibilities">
            <textarea
              rows={2}
              value={form.responsibilities}
              onChange={(e) => setForm((p) => ({ ...p, responsibilities: e.target.value }))}
              className={inputClass}
            />
          </FormField>

          <FormField label="Qualifications">
            <textarea
              rows={2}
              value={form.qualifications}
              onChange={(e) => setForm((p) => ({ ...p, qualifications: e.target.value }))}
              className={inputClass}
            />
          </FormField>

          <div className="d-flex justify-content-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              {editingJobId ? 'Save Changes' : 'Publish Job'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default RecruiterJobsPage;
