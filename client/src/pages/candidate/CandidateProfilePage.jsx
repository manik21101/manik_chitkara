import { useEffect, useState } from 'react';
import fetchClient, { getErrorMessage, resolveAssetUrl } from '../../api/fetchClient';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import FormField, { inputClass } from '../../components/common/FormField';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Modal from '../../components/common/Modal';

const CandidateProfilePage = () => {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingResume, setUploadingResume] = useState(false);
  const [parsingResume, setParsingResume] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const [profile, setProfile] = useState({
    phone: '',
    location: '',
    headline: '',
    bio: '',
    profilePicture: '',
    skills: [],
    education: [],
    experience: [],
    certifications: [],
    projects: [],
    achievements: [],
    resume: null,
    profileLinks: { linkedin: '', github: '', portfolio: '' },
    completionPercentage: 0
  });

  const [skillInput, setSkillInput] = useState('');
  const [achievementInput, setAchievementInput] = useState('');
  const [parsedModalOpen, setParsedModalOpen] = useState(false);
  const [parsedData, setParsedData] = useState(null);

  useEffect(() => {
    const loadProfile = async () => {
      setLoading(true);
      try {
        const res = await fetchClient.get('/candidate/profile');
        const p = res.data.data.profile;
        setProfile({
          ...p,
          profileLinks: p.profileLinks || { linkedin: '', github: '', portfolio: '' }
        });
      } catch (err) {
        showToast(getErrorMessage(err), 'error');
      } finally {
        setLoading(false);
      }
    };
    loadProfile();
  }, [showToast]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetchClient.put('/candidate/profile', {
        phone: profile.phone,
        location: profile.location,
        headline: profile.headline,
        bio: profile.bio,
        education: profile.education,
        experience: profile.experience,
        skills: profile.skills,
        certifications: profile.certifications,
        projects: profile.projects,
        achievements: profile.achievements,
        profileLinks: profile.profileLinks
      });
      setProfile((prev) => ({
        ...prev,
        ...res.data.data.profile
      }));
      showToast('Candidate profile saved!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await fetchClient.post('/candidate/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile((prev) => ({
        ...prev,
        profilePicture: res.data.data.profilePicture,
        completionPercentage: res.data.data.completionPercentage
      }));
      showToast('Profile picture updated!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingResume(true);
    try {
      const formData = new FormData();
      formData.append('resume', file);
      const res = await fetchClient.post('/candidate/resume', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setProfile((prev) => ({
        ...prev,
        resume: res.data.data.resume,
        completionPercentage: res.data.data.completionPercentage
      }));
      showToast('Resume PDF uploaded!', 'success');
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setUploadingResume(false);
    }
  };

  const handleParseSavedResume = async () => {
    setParsingResume(true);
    try {
      const res = await fetchClient.post('/candidate/resume/parse');
      setParsedData(res.data.data.extracted);
      setParsedModalOpen(true);
    } catch (err) {
      showToast(getErrorMessage(err), 'error');
    } finally {
      setParsingResume(false);
    }
  };

  const applyParsedDetails = () => {
    if (!parsedData) return;
    setProfile((prev) => {
      const mergedSkills = [
        ...new Set([...(prev.skills || []), ...(parsedData.skills || [])])
      ];
      return {
        ...prev,
        phone: prev.phone || parsedData.phone || '',
        skills: mergedSkills,
        profileLinks: {
          ...prev.profileLinks,
          linkedin: prev.profileLinks.linkedin || parsedData.profileLinks?.linkedin || '',
          github: prev.profileLinks.github || parsedData.profileLinks?.github || ''
        }
      };
    });
    setParsedModalOpen(false);
    showToast('Extracted fields applied to form. Click "Save Profile" to persist.', 'info');
  };

  const addSkill = () => {
    const clean = skillInput.trim();
    if (!clean) return;
    if (!profile.skills.includes(clean)) {
      setProfile((p) => ({ ...p, skills: [...p.skills, clean] }));
    }
    setSkillInput('');
  };

  const addAchievement = () => {
    const clean = achievementInput.trim();
    if (!clean) return;
    setProfile((p) => ({ ...p, achievements: [...p.achievements, clean] }));
    setAchievementInput('');
  };

  if (loading) return <LoadingSpinner label="Loading profile..." />;

  return (
    <div className="stack-6">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          <h1 className="fs-3 fw-bold text-dark">Profile &amp; Resume Management</h1>
          <p className="small text-secondary">
            Profile Completion: <strong className="text-primary">{profile.completionPercentage}%</strong>
          </p>
        </div>
      </div>

      <div className="layout-grid layout-grid-1 layout-grid-md-2 gap-4">
        <Card title="Profile Picture" subtitle="JPG, JPEG, PNG, or WEBP (max 2MB)">
          <div className="d-flex align-items-center gap-4">
            {profile.profilePicture ? (
              <img
                src={resolveAssetUrl(profile.profilePicture)}
                alt="Profile"
                className="width-16 height-16 rounded-pill object-cover border border-secondary-subtle"
              />
            ) : (
              <div className="width-16 height-16 rounded-pill bg-light d-flex align-items-center justify-content-center text-secondary small">
                No Photo
              </div>
            )}
            <label className="">
              <span className="d-inline-block px-3 py-2 small fw-medium rounded-3 border border-secondary bg-white hover-bg-light">
                {uploadingAvatar ? 'Uploading...' : 'Upload Photo'}
              </span>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleAvatarUpload}
                className="d-none"
              />
            </label>
          </div>
        </Card>

        <Card title="Resume (PDF)" subtitle="PDF only (max 5MB). Replace anytime.">
          <div className="stack-3">
            {profile.resume?.path ? (
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 p-3 rounded-3 bg-light border border-secondary-subtle small">
                <span className="fw-medium text-dark text-truncate width-limit-200">
                  {profile.resume.originalName}
                </span>
                <a
                  href={resolveAssetUrl(profile.resume.path)}
                  target="_blank"
                  rel="noreferrer"
                  className="text-primary fw-semibold hover-underline"
                >
                  View PDF
                </a>
              </div>
            ) : (
              <p className="small text-secondary">No resume uploaded yet.</p>
            )}

            <div className="d-flex flex-wrap align-items-center gap-2">
              <label className="">
                <span className="d-inline-block px-3 py-2 small fw-medium rounded-3 bg-primary text-white hover-bg-brand">
                  {uploadingResume ? 'Uploading...' : profile.resume?.path ? 'Replace PDF' : 'Upload PDF'}
                </span>
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  onChange={handleResumeUpload}
                  className="d-none"
                />
              </label>

              {profile.resume?.path && (
                <Button
                  variant="secondary"
                  size="sm"
                  loading={parsingResume}
                  onClick={handleParseSavedResume}
                >
                  Parse Resume for Review
                </Button>
              )}
            </div>
          </div>
        </Card>
      </div>

      <form onSubmit={handleSaveProfile} className="stack-6">
        <Card title="Personal Information & Links">
          <div className="layout-grid layout-grid-1 layout-grid-md-2 gap-4">
            <FormField label="Professional Headline">
              <input
                type="text"
                value={profile.headline}
                onChange={(e) => setProfile((p) => ({ ...p, headline: e.target.value }))}
                placeholder="e.g. Full-Stack MERN Developer"
                className={inputClass}
              />
            </FormField>
            <FormField label="Phone Number">
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile((p) => ({ ...p, phone: e.target.value }))}
                placeholder="+91 98765 43210"
                className={inputClass}
              />
            </FormField>
            <FormField label="Location">
              <input
                type="text"
                value={profile.location}
                onChange={(e) => setProfile((p) => ({ ...p, location: e.target.value }))}
                placeholder="Bengaluru, India"
                className={inputClass}
              />
            </FormField>
            <FormField label="LinkedIn Profile URL">
              <input
                type="url"
                value={profile.profileLinks.linkedin}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    profileLinks: { ...p.profileLinks, linkedin: e.target.value }
                  }))
                }
                placeholder="https://linkedin.com/in/username"
                className={inputClass}
              />
            </FormField>
            <FormField label="GitHub Profile URL">
              <input
                type="url"
                value={profile.profileLinks.github}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    profileLinks: { ...p.profileLinks, github: e.target.value }
                  }))
                }
                placeholder="https://github.com/username"
                className={inputClass}
              />
            </FormField>
            <FormField label="Portfolio URL">
              <input
                type="url"
                value={profile.profileLinks.portfolio}
                onChange={(e) =>
                  setProfile((p) => ({
                    ...p,
                    profileLinks: { ...p.profileLinks, portfolio: e.target.value }
                  }))
                }
                placeholder="https://yourportfolio.dev"
                className={inputClass}
              />
            </FormField>
            <div className="col-span-md-2">
              <FormField label="Professional Summary">
                <textarea
                  rows={3}
                  value={profile.bio}
                  onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
                  placeholder="Summarize your background and career focus..."
                  className={inputClass}
                />
              </FormField>
            </div>
          </div>
        </Card>

        <Card title="Skills">
          <div className="stack-3">
            <div className="d-flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Add a skill (e.g. React.js, MongoDB, Express.js)"
                className={inputClass}
              />
              <Button variant="secondary" onClick={addSkill}>
                Add
              </Button>
            </div>
            <div className="d-flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill small fw-medium bg-primary-subtle text-primary border border-primary-subtle"
                >
                  {skill}
                  <button
                    type="button"
                    onClick={() =>
                      setProfile((p) => ({
                        ...p,
                        skills: p.skills.filter((s) => s !== skill)
                      }))
                    }
                    className="hover-text-danger "
                  >
                    ✕
                  </button>
                </span>
              ))}
            </div>
          </div>
        </Card>

        <Card
          title="Education History"
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setProfile((p) => ({
                  ...p,
                  education: [
                    ...p.education,
                    { institution: '', degree: '', fieldOfStudy: '', startYear: '', endYear: '', grade: '' }
                  ]
                }))
              }
            >
              + Add Education
            </Button>
          }
        >
          <div className="stack-4">
            {profile.education.map((edu, idx) => (
              <div key={edu._id || idx} className="p-4 rounded-3 border border-secondary-subtle stack-3">
                <div className="layout-grid layout-grid-1 layout-grid-sm-3 gap-3">
                  <input
                    placeholder="Institution"
                    value={edu.institution}
                    onChange={(e) => {
                      const next = [...profile.education];
                      next[idx] = { ...next[idx], institution: e.target.value };
                      setProfile((p) => ({ ...p, education: next }));
                    }}
                    className={inputClass}
                    required
                  />
                  <input
                    placeholder="Degree (e.g. B.Tech)"
                    value={edu.degree}
                    onChange={(e) => {
                      const next = [...profile.education];
                      next[idx] = { ...next[idx], degree: e.target.value };
                      setProfile((p) => ({ ...p, education: next }));
                    }}
                    className={inputClass}
                    required
                  />
                  <input
                    placeholder="Field of Study"
                    value={edu.fieldOfStudy}
                    onChange={(e) => {
                      const next = [...profile.education];
                      next[idx] = { ...next[idx], fieldOfStudy: e.target.value };
                      setProfile((p) => ({ ...p, education: next }));
                    }}
                    className={inputClass}
                  />
                  <input
                    placeholder="Start Year"
                    value={edu.startYear}
                    onChange={(e) => {
                      const next = [...profile.education];
                      next[idx] = { ...next[idx], startYear: e.target.value };
                      setProfile((p) => ({ ...p, education: next }));
                    }}
                    className={inputClass}
                  />
                  <input
                    placeholder="End Year"
                    value={edu.endYear}
                    onChange={(e) => {
                      const next = [...profile.education];
                      next[idx] = { ...next[idx], endYear: e.target.value };
                      setProfile((p) => ({ ...p, education: next }));
                    }}
                    className={inputClass}
                  />
                  <input
                    placeholder="CGPA / Percentage"
                    value={edu.grade}
                    onChange={(e) => {
                      const next = [...profile.education];
                      next[idx] = { ...next[idx], grade: e.target.value };
                      setProfile((p) => ({ ...p, education: next }));
                    }}
                    className={inputClass}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setProfile((p) => ({
                      ...p,
                      education: p.education.filter((_, i) => i !== idx)
                    }))
                  }
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Work Experience"
          actions={
            <Button
              variant="secondary"
              size="sm"
              onClick={() =>
                setProfile((p) => ({
                  ...p,
                  experience: [
                    ...p.experience,
                    { company: '', title: '', location: '', startDate: '', endDate: '', description: '' }
                  ]
                }))
              }
            >
              + Add Experience
            </Button>
          }
        >
          <div className="stack-4">
            {profile.experience.map((exp, idx) => (
              <div key={exp._id || idx} className="p-4 rounded-3 border border-secondary-subtle stack-3">
                <div className="layout-grid layout-grid-1 layout-grid-sm-2 gap-3">
                  <input
                    placeholder="Job Title"
                    value={exp.title}
                    onChange={(e) => {
                      const next = [...profile.experience];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setProfile((p) => ({ ...p, experience: next }));
                    }}
                    className={inputClass}
                    required
                  />
                  <input
                    placeholder="Company Name"
                    value={exp.company}
                    onChange={(e) => {
                      const next = [...profile.experience];
                      next[idx] = { ...next[idx], company: e.target.value };
                      setProfile((p) => ({ ...p, experience: next }));
                    }}
                    className={inputClass}
                    required
                  />
                  <input
                    placeholder="Start Date (e.g. Jan 2024)"
                    value={exp.startDate}
                    onChange={(e) => {
                      const next = [...profile.experience];
                      next[idx] = { ...next[idx], startDate: e.target.value };
                      setProfile((p) => ({ ...p, experience: next }));
                    }}
                    className={inputClass}
                  />
                  <input
                    placeholder="End Date (or Present)"
                    value={exp.endDate}
                    onChange={(e) => {
                      const next = [...profile.experience];
                      next[idx] = { ...next[idx], endDate: e.target.value };
                      setProfile((p) => ({ ...p, experience: next }));
                    }}
                    className={inputClass}
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Key responsibilities and impact..."
                  value={exp.description}
                  onChange={(e) => {
                    const next = [...profile.experience];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setProfile((p) => ({ ...p, experience: next }));
                  }}
                  className={inputClass}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setProfile((p) => ({
                      ...p,
                      experience: p.experience.filter((_, i) => i !== idx)
                    }))
                  }
                >
                  Remove
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card
          title="Projects & Certifications"
          actions={
            <div className="d-flex gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setProfile((p) => ({
                    ...p,
                    projects: [...p.projects, { title: '', description: '', techStack: [], projectUrl: '' }]
                  }))
                }
              >
                + Project
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  setProfile((p) => ({
                    ...p,
                    certifications: [
                      ...p.certifications,
                      { name: '', issuer: '', issueDate: '', credentialUrl: '' }
                    ]
                  }))
                }
              >
                + Certification
              </Button>
            </div>
          }
        >
          <div className="stack-4">
            {profile.projects.map((proj, idx) => (
              <div key={proj._id || idx} className="p-4 rounded-3 border border-secondary-subtle stack-2">
                <div className="layout-grid layout-grid-1 layout-grid-sm-2 gap-3">
                  <input
                    placeholder="Project Title"
                    value={proj.title}
                    onChange={(e) => {
                      const next = [...profile.projects];
                      next[idx] = { ...next[idx], title: e.target.value };
                      setProfile((p) => ({ ...p, projects: next }));
                    }}
                    className={inputClass}
                    required
                  />
                  <input
                    placeholder="Project URL"
                    value={proj.projectUrl}
                    onChange={(e) => {
                      const next = [...profile.projects];
                      next[idx] = { ...next[idx], projectUrl: e.target.value };
                      setProfile((p) => ({ ...p, projects: next }));
                    }}
                    className={inputClass}
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Project Description"
                  value={proj.description}
                  onChange={(e) => {
                    const next = [...profile.projects];
                    next[idx] = { ...next[idx], description: e.target.value };
                    setProfile((p) => ({ ...p, projects: next }));
                  }}
                  className={inputClass}
                />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setProfile((p) => ({
                      ...p,
                      projects: p.projects.filter((_, i) => i !== idx)
                    }))
                  }
                >
                  Remove Project
                </Button>
              </div>
            ))}

            {profile.certifications.map((cert, idx) => (
              <div key={cert._id || idx} className="p-4 rounded-3 border border-secondary-subtle stack-2">
                <div className="layout-grid layout-grid-1 layout-grid-sm-3 gap-3">
                  <input
                    placeholder="Certification Name"
                    value={cert.name}
                    onChange={(e) => {
                      const next = [...profile.certifications];
                      next[idx] = { ...next[idx], name: e.target.value };
                      setProfile((p) => ({ ...p, certifications: next }));
                    }}
                    className={inputClass}
                    required
                  />
                  <input
                    placeholder="Issuer"
                    value={cert.issuer}
                    onChange={(e) => {
                      const next = [...profile.certifications];
                      next[idx] = { ...next[idx], issuer: e.target.value };
                      setProfile((p) => ({ ...p, certifications: next }));
                    }}
                    className={inputClass}
                  />
                  <input
                    placeholder="Issue Date"
                    value={cert.issueDate}
                    onChange={(e) => {
                      const next = [...profile.certifications];
                      next[idx] = { ...next[idx], issueDate: e.target.value };
                      setProfile((p) => ({ ...p, certifications: next }));
                    }}
                    className={inputClass}
                  />
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setProfile((p) => ({
                      ...p,
                      certifications: p.certifications.filter((_, i) => i !== idx)
                    }))
                  }
                >
                  Remove Certification
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Achievements">
          <div className="stack-3">
            <div className="d-flex gap-2">
              <input
                type="text"
                value={achievementInput}
                onChange={(e) => setAchievementInput(e.target.value)}
                placeholder="Add an achievement or award..."
                className={inputClass}
              />
              <Button variant="secondary" onClick={addAchievement}>
                Add
              </Button>
            </div>
            <ul className="stack-1.5 small">
              {profile.achievements.map((item, idx) => (
                <li
                  key={`${item}-${idx}`}
                  className="d-flex align-items-center justify-content-between p-2 rounded bg-light border border-secondary-subtle"
                >
                  <span>{item}</span>
                  <button
                    type="button"
                    onClick={() =>
                      setProfile((p) => ({
                        ...p,
                        achievements: p.achievements.filter((_, i) => i !== idx)
                      }))
                    }
                    className="small text-danger "
                  >
                    Remove
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </Card>

        <div className="d-flex justify-content-end">
          <Button type="submit" size="lg" loading={saving}>
            Save Candidate Profile
          </Button>
        </div>
      </form>

      <Modal
        open={parsedModalOpen}
        onClose={() => setParsedModalOpen(false)}
        title="Review Extracted Resume Details"
        maxWidth="width-limit-xl"
      >
        {parsedData && (
          <div className="stack-4 small">
            <p className="small text-secondary bg-warning-subtle border border-warning-subtle p-3 rounded-3">
              Please review extracted information carefully before applying it to your profile.
            </p>
            <div>
              <p className="small text-secondary">Detected Name / Email / Phone</p>
              <p className="fw-medium text-dark">
                {parsedData.name || '—'} • {parsedData.email || '—'} • {parsedData.phone || '—'}
              </p>
            </div>
            <div>
              <p className="small text-secondary mb-1">Detected Skills</p>
              <div className="d-flex flex-wrap gap-2">
                {(parsedData.skills || []).length === 0 ? (
                  <span className="text-secondary">No known skills matched</span>
                ) : (
                  parsedData.skills.map((s) => (
                    <span key={s} className="px-2 py-1 rounded bg-primary-subtle text-primary small">
                      {s}
                    </span>
                  ))
                )}
              </div>
            </div>
            {parsedData.experienceSummary && (
              <div>
                <p className="small text-secondary mb-1">Experience Snippet</p>
                <p className="small text-secondary bg-light p-2 rounded border border-secondary-subtle">
                  {parsedData.experienceSummary}
                </p>
              </div>
            )}
            <div className="d-flex justify-content-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setParsedModalOpen(false)}>
                Discard
              </Button>
              <Button onClick={applyParsedDetails}>Apply to Profile Form</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default CandidateProfilePage;
