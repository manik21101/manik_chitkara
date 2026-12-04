const LoadingSpinner = ({ label = 'Loading...' }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-5 gap-3 text-secondary">
    <div className="icon-size-8 border border-4 border-primary-subtle spinner-accent rounded-pill animate-spin" />
    <span className="small fw-medium">{label}</span>
  </div>
);

export default LoadingSpinner;
