import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Palette, Search, Sparkles, X } from 'lucide-react';
import { THEMES } from '../lib/theme.ts';

export default function CommandPalette({ open, onClose, menu = [], onNavigate, currentThemeId, onSelectTheme }) {
  const [query, setQuery] = useState('');
  const inputRef = useRef(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const filteredNav = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return menu;
    return menu.filter((item) => item.label.toLowerCase().includes(q));
  }, [menu, query]);

  const filteredThemes = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return THEMES;
    return THEMES.filter((t) => `${t.name} ${t.tagline}`.toLowerCase().includes(q));
  }, [query]);

  if (!open) return null;

  return (
    <div className="modal-backdrop-custom" onClick={onClose}>
      <div className="modal-panel-custom p-3 p-md-4 animate-fade-up" onClick={(e) => e.stopPropagation()}>
        <div className="d-flex align-items-center gap-2 pb-3 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
          <Search size={18} style={{ color: 'var(--accent)' }} />
          <input
            ref={inputRef}
            className="form-control border-0 bg-transparent shadow-none px-1"
            placeholder="Jump to a screen or switch theme..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button type="button" className="icon-btn-glass" onClick={onClose} aria-label="Close command palette">
            <X size={16} />
          </button>
        </div>

        <div className="mt-3">
          <div className="small text-muted text-uppercase fw-bold mb-2" style={{ letterSpacing: '0.08em' }}>
            Navigation
          </div>
          {filteredNav.length === 0 ? (
            <p className="text-muted small mb-3">No matching routes.</p>
          ) : (
            <div className="d-flex flex-column gap-2 mb-4">
              {filteredNav.map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.to}
                    type="button"
                    className="btn-soft d-flex align-items-center justify-content-between px-3 py-2 text-start w-100"
                    onClick={() => {
                      onNavigate(item.to);
                      onClose();
                    }}
                  >
                    <span className="d-flex align-items-center gap-2">
                      {Icon ? <Icon size={17} style={{ color: 'var(--accent)' }} /> : null}
                      <span>{item.label}</span>
                    </span>
                    <ArrowRight size={15} className="text-muted" />
                  </button>
                );
              })}
            </div>
          )}

          <div className="small text-muted text-uppercase fw-bold mb-2 d-flex align-items-center gap-1" style={{ letterSpacing: '0.08em' }}>
            <Palette size={14} /> Instant Theme Switch
          </div>
          <div className="row g-2">
            {filteredThemes.map((theme) => {
              const active = theme.id === currentThemeId;
              return (
                <div className="col-6 col-md-4" key={theme.id}>
                  <button
                    type="button"
                    className={`theme-swatch-card w-100 p-2 ${active ? 'selected' : ''}`}
                    onClick={() => {
                      onSelectTheme(theme.id);
                      onClose();
                    }}
                  >
                    <div className="d-flex align-items-center gap-2">
                      <span
                        style={{
                          width: 18,
                          height: 18,
                          borderRadius: 6,
                          background: `linear-gradient(135deg, ${theme.preview.accent}, ${theme.preview.secondary})`,
                          display: 'inline-block',
                          flexShrink: 0,
                        }}
                      />
                      <span className="small fw-semibold text-truncate">{theme.name}</span>
                      {active ? <Sparkles size={13} className="ms-auto" style={{ color: 'var(--accent)' }} /> : null}
                    </div>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
