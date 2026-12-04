const Card = ({ title, subtitle, actions, children, className = '' }) => (
  <div className={`content-card ${className}`}>
    {(title || subtitle || actions) && (
      <div className="px-4 py-3 border-bottom d-flex flex-wrap align-items-center justify-content-between gap-3">
        <div>
          {title && <h3 className="fw-bold text-dark">{title}</h3>}
          {subtitle && <p className="small text-secondary mb-0 mt-1">{subtitle}</p>}
        </div>
        {actions && <div className="d-flex align-items-center gap-2">{actions}</div>}
      </div>
    )}
    <div className="p-4">{children}</div>
  </div>
);

export default Card;
