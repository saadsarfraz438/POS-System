import { LumenLogoMark } from './BrandGraphics.jsx';

export default function Footer({ className = '', compact = false }) {
  const year = new Date().getFullYear();

  return (
    <footer className={`app-footer ${compact ? 'app-footer-compact' : ''} ${className}`.trim()}>
      <div className="d-flex align-items-center gap-2">
        <span
          className="d-inline-grid"
          style={{
            width: 26,
            height: 26,
            borderRadius: 8,
            placeItems: 'center',
            background: 'var(--accent-gradient)',
          }}
        >
          <LumenLogoMark size={15} />
        </span>
        <small className="fw-semibold">© {year} Lumensoft POS</small>
        <small className="d-none d-sm-inline">• Built for modern retail operations</small>
      </div>
      <div>
        <small>Commercial inquiries: saadsarfraz.se@gmail.com</small>
      </div>
    </footer>
  );
}
