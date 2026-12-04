import React from 'react';

const VARIANT_CLASSES = {
  neutral: 'hs-badge-neutral',
  info: 'hs-badge-info',
  success: 'hs-badge-success',
  warning: 'hs-badge-warning',
  danger: 'hs-badge-danger',
  purple: 'hs-badge-purple'
};

export const STATUS_BADGE_MAP = {
  Applied: 'info',
  'Under Review': 'warning',
  Shortlisted: 'purple',
  'Interview Scheduled': 'info',
  Selected: 'success',
  Rejected: 'danger',
  open: 'success',
  closed: 'neutral',
  active: 'success',
  suspended: 'danger',
  deactivated: 'neutral',
  approved: 'success',
  pending: 'warning',
  rejected: 'danger',
  removed: 'danger',
  Scheduled: 'info',
  Rescheduled: 'warning',
  Completed: 'success',
  Cancelled: 'danger',
  resolved: 'success',
  reviewed: 'info',
  dismissed: 'neutral'
};

const Badge = React.memo(({ children, variant, status, className = '' }) => {
  const resolvedVariant = variant || STATUS_BADGE_MAP[status] || 'neutral';
  return (
    <span className={`hs-badge ${VARIANT_CLASSES[resolvedVariant] || VARIANT_CLASSES.neutral} ${className}`}>
      <span className="hs-badge-dot" aria-hidden="true" />
      <span>{children}</span>
    </span>
  );
});

export default Badge;
