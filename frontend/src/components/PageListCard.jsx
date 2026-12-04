export default function PageListCard({
  title,
  description,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  loading = false,
  loadingLabel = 'Loading...',
  emptyText = 'No records found.',
  action,
  children,
}) {
  return (
    <div className="card border-0 panel-card h-100">
      <div className="card-body p-3 p-md-4">
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-2 mb-3">
          <div>
            <h5 className="mb-1 fw-bold">{title}</h5>
            {description ? <p className="text-muted mb-0 small">{description}</p> : null}
          </div>
          <div className="d-flex align-items-center gap-2">
            {action}
            {onSearchChange ? (
              <div className="input-group search-box" style={{ maxWidth: 280 }}>
                <span className="input-group-text"><i className="bi bi-search" /></span>
                <input className="form-control" placeholder={searchPlaceholder} value={searchValue} onChange={onSearchChange} />
              </div>
            ) : null}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />
            <p className="mt-2 mb-0 text-muted">{loadingLabel}</p>
          </div>
        ) : children ? (
          children
        ) : (
          <div className="text-center py-5 text-muted">{emptyText}</div>
        )}
      </div>
    </div>
  );
}
