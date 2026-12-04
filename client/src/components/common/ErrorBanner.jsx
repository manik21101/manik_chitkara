import { AlertCircleIcon } from './Icons';

const ErrorBanner = ({ message, onRetry }) => {
  if (!message) return null;
  return (
    <div className="rounded-3 bg-danger-subtle border border-danger-subtle p-3 p-md-4 d-flex flex-wrap align-items-center justify-content-between gap-3 small text-danger-emphasis">
      <div className="d-flex align-items-center gap-2">
        <AlertCircleIcon className="icon-size-5 shrink-0" />
        <span className="fw-medium">{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="btn btn-sm btn-outline-danger fw-semibold"
        >
          Retry
        </button>
      )}
    </div>
  );
};

export default ErrorBanner;
