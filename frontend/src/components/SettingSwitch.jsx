export default function SettingSwitch({ label, checked, onChange, description }) {
  return (
    <label
      className="d-flex align-items-center justify-content-between gap-3 p-3 rounded-4 mb-2 border"
      style={{
        cursor: 'pointer',
        background: checked ? 'var(--accent-soft)' : 'var(--surface-muted)',
        borderColor: checked ? 'var(--border-strong)' : 'var(--border-color)',
        transition: 'all 0.2s ease',
      }}
    >
      <div>
        <div className="fw-semibold" style={{ color: 'var(--text-color)' }}>{label}</div>
        {description ? <small className="text-muted d-block">{description}</small> : null}
      </div>
      <div className="form-check form-switch m-0">
        <input className="form-check-input" type="checkbox" checked={checked} onChange={onChange} style={{ width: '2.6em', height: '1.35em', cursor: 'pointer' }} />
      </div>
    </label>
  );
}
