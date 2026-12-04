import React from 'react';
import { Link } from 'react-router-dom';
import Badge from '../common/Badge';
import { ArrowRightIcon, BookmarkIcon, ClockIcon, MapPinIcon } from '../common/Icons';
import { resolveAssetUrl } from '../../api/fetchClient';

const JobCard = React.memo(({ job, onToggleSave, showSaveButton = true }) => {
  const companyName = job.companyId?.name || 'Company';
  const companyLogo = job.companyId?.logo ? resolveAssetUrl(job.companyId.logo) : '';

  return (
    <div className="hs-job-card">
      <div className="stack-3">
        <div className="d-flex align-items-start justify-content-between gap-3">
          <div className="d-flex align-items-center gap-3 min-w-0">
            {companyLogo ? (
              <img
                src={companyLogo}
                alt={companyName}
                className="width-11 height-11 rounded-3 object-cover border border-secondary-subtle shrink-0"
              />
            ) : (
              <div className="width-11 height-11 rounded-3 hs-company-monogram fw-bold d-flex align-items-center justify-content-center shrink-0 shadow-sm">
                {companyName.charAt(0).toUpperCase()}
              </div>
            )}
            <div className="min-w-0">
              <Link
                to={`/jobs/${job._id}`}
                className="fw-bold text-dark hover-text-primary line-clamp-1 d-block"
              >
                {job.title}
              </Link>
              <Link
                to={job.companyId?._id ? `/companies/${job.companyId._id}` : '#'}
                className="small fw-medium text-secondary hover-text-primary d-block text-truncate mt-1"
              >
                {companyName}
              </Link>
            </div>
          </div>

          {showSaveButton && onToggleSave && (
            <button
              type="button"
              onClick={() => onToggleSave(job._id, job.isSaved)}
              title={job.isSaved ? 'Remove from wishlist' : 'Save job'}
              className={`hs-icon-btn shrink-0 ${
                job.isSaved ? 'border-primary-subtle bg-primary-subtle text-primary' : ''
              }`}
            >
              <BookmarkIcon filled={Boolean(job.isSaved)} className="icon-size-4" />
            </button>
          )}
        </div>

        <div className="d-flex flex-wrap align-items-center gap-2 small text-secondary">
          <span className="d-inline-flex align-items-center gap-1">
            <MapPinIcon className="icon-size-4 text-secondary" />
            <span>{job.location}</span>
          </span>
          <Badge variant="info">{job.jobType}</Badge>
          <Badge variant="neutral">{job.experience}</Badge>
        </div>

        {job.salaryRange && (
          <p className="small fw-bold text-dark mb-0">
            {job.salaryRange.currency || 'INR'} {Number(job.salaryRange.min).toLocaleString()} –{' '}
            {Number(job.salaryRange.max).toLocaleString()}{' '}
            <span className="fw-normal text-secondary">/ yr</span>
          </p>
        )}

        <div className="d-flex flex-wrap gap-2">
          {(job.requiredSkills || []).slice(0, 4).map((skill) => (
            <span key={skill} className="hs-skill-pill">
              {skill}
            </span>
          ))}
          {(job.requiredSkills || []).length > 4 && (
            <span className="hs-skill-pill">+{job.requiredSkills.length - 4} more</span>
          )}
        </div>

        {job.matchInfo && (
          <div className="p-3 rounded-3 bg-light border border-secondary-subtle">
            <div className="d-flex align-items-center justify-content-between small fw-semibold mb-2">
              <span className="text-secondary">Skill Overlap Match</span>
              <span className="text-accent">{job.matchInfo.matchPercentage}%</span>
            </div>
            <div className="hs-progress-track">
              <div
                className="hs-progress-fill"
                style={{ width: `${job.matchInfo.matchPercentage}%` }}
              />
            </div>
          </div>
        )}
      </div>

      <div className="pt-3 border-top d-flex align-items-center justify-content-between gap-2 small">
        <span className="text-secondary d-inline-flex align-items-center gap-1">
          <ClockIcon className="icon-size-4" />
          <span>Due {new Date(job.deadline).toLocaleDateString()}</span>
        </span>
        <div className="d-flex align-items-center gap-2">
          {job.hasApplied && <Badge variant="success">Applied</Badge>}
          <Link
            to={`/jobs/${job._id}`}
            className="fw-semibold text-primary hover-underline d-inline-flex align-items-center gap-1"
          >
            <span>View Details</span>
            <ArrowRightIcon className="icon-size-4" />
          </Link>
        </div>
      </div>
    </div>
  );
});

export default JobCard;
