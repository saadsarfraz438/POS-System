export default function SectionCard({ title, subtitle, action, children, footer, className = '' }) {
  return (
    <div className={`card border-0 panel-card ${className}`.trim()}>
      <div className="card-body p-3 p-md-4">
        {title || action ? (
          <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
            <div>
              {title ? <h5 className="mb-0 fw-bold">{title}</h5> : null}
              {subtitle ? <small className="text-muted">{subtitle}</small> : null}
            </div>
            {action ? <div>{action}</div> : null}
          </div>
        ) : null}
        {children}
      </div>
      {footer ? <div className="card-footer bg-transparent border-0 px-3 px-md-4 pb-3 pb-md-4 pt-0">{footer}</div> : null}
    </div>
  );
}
