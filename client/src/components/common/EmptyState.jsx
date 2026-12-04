import { InboxIcon } from './Icons';

const EmptyState = ({ title, description, action }) => (
  <div className="empty-state text-center py-5 px-4">
    <div className="hs-empty-icon mx-auto">
      <InboxIcon className="icon-size-6" />
    </div>
    <h3 className="fs-5 fw-bold text-dark mb-1">{title}</h3>
    {description && <p className="mt-1 mb-0 small text-secondary width-limit-md mx-auto">{description}</p>}
    {action && <div className="mt-4 d-flex justify-content-center">{action}</div>}
  </div>
);

export default EmptyState;
