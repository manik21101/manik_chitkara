const FormField = ({ label, error, required, children, hint }) => (
  <div className="mb-3">
    {label && (
      <label className="form-label fw-medium">
        {label}
        {required && <span className="text-danger ms-1">*</span>}
      </label>
    )}
    {children}
    {hint && !error && <p className="form-text">{hint}</p>}
    {error && <p className="small text-danger">{error}</p>}
  </div>
);

export const inputClass = 'form-control';

export default FormField;
