import { Link } from 'react-router-dom';
import { ArrowLeft, Home } from 'lucide-react';
import { LostPageCharacter } from '../components/BrandGraphics.jsx';

export default function NotFoundPage() {
  return (
    <div className="auth-split-shell d-flex align-items-center justify-content-center p-4">
      <div className="ambient-grid" />
      <div className="glass-panel p-4 p-md-5 text-center position-relative z-1 animate-fade-up" style={{ maxWidth: 520 }}>
        <div className="animate-float mb-2">
          <LostPageCharacter size={210} />
        </div>
        <span className="pill-badge pill-accent font-mono-num mb-2">ERROR 404</span>
        <h1 className="display-5 fw-bold mb-2">Route Not Found</h1>
        <p className="text-muted mb-4">
          Our store clerk checked every aisle, but the page you requested does not exist or has moved.
        </p>
        <div className="d-flex flex-wrap justify-content-center gap-2">
          <Link to="/" className="btn-accent text-decoration-none d-inline-flex align-items-center gap-2 px-4 py-2">
            <Home size={16} /> Back to Workspace
          </Link>
          <Link to="/admin/login" className="btn btn-soft text-decoration-none d-inline-flex align-items-center gap-2 px-4 py-2">
            <ArrowLeft size={16} /> Go to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
