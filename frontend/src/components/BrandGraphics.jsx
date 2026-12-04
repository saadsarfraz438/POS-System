import { useId } from 'react';

export function LumenLogoMark({ size = 24 }) {
  const uid = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 36 36" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id={`lumen-grad-${uid}`} x1="4" y1="4" x2="32" y2="32" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#ffffff" stopOpacity="0.98" />
          <stop offset="100%" stopColor="#dbeafe" stopOpacity="0.82" />
        </linearGradient>
      </defs>
      <path
        d="M18 3L31 10.5V25.5L18 33L5 25.5V10.5L18 3Z"
        stroke={`url(#lumen-grad-${uid})`}
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <path
        d="M18 9L25.5 13.3V21.9L18 26.2L10.5 21.9V13.3L18 9Z"
        fill="rgba(255,255,255,0.22)"
        stroke="#ffffff"
        strokeWidth="1.6"
      />
      <circle cx="18" cy="17.6" r="3" fill="#ffffff" />
    </svg>
  );
}

export function CharacterAvatar({ role = 'admin', size = 44, name = '' }) {
  const uid = useId();
  const isAdmin = role === 'admin';
  const palette = isAdmin
    ? { bg1: '#2563eb', bg2: '#7c3aed', skin: '#f6c7a6', hair: '#1e293b', outfit: '#0f172a', accent: '#38bdf8' }
    : { bg1: '#059669', bg2: '#0ea5e9', skin: '#f5be98', hair: '#3b2416', outfit: '#065f46', accent: '#fbbf24' };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      aria-label={name || (isAdmin ? 'Admin character' : 'Salesperson character')}
      style={{ borderRadius: '14px', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={`av-${uid}`} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.bg1} />
          <stop offset="100%" stopColor={palette.bg2} />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill={`url(#av-${uid})`} />
      <circle cx="52" cy="12" r="14" fill="rgba(255,255,255,0.12)" />
      {/* Shoulders / Outfit */}
      <path
        d="M12 64C12 49 20 43 32 43C44 43 52 49 52 64H12Z"
        fill={palette.outfit}
      />
      {/* Shirt collar / Lanyard */}
      <path d="M25 44L32 53L39 44H25Z" fill="#ffffff" fillOpacity="0.92" />
      <rect x="29" y="52" width="6" height="8" rx="1.5" fill={palette.accent} />
      {/* Neck & Head */}
      <rect x="27" y="34" width="10" height="11" rx="4" fill={palette.skin} />
      <circle cx="32" cy="26" r="12" fill={palette.skin} />
      {/* Hair */}
      {isAdmin ? (
        <path
          d="M20 25C20 16.5 25.5 12 32 12C39 12 44 16.5 44 25C42 20 37 18.5 32 18.5C27 18.5 22 20 20 25Z"
          fill={palette.hair}
        />
      ) : (
        <>
          <path
            d="M20 24C20 15.5 26 11 32 11C39 11 44 15.5 44 24C40 20 35 19 32 19C28 19 23 20 20 24Z"
            fill={palette.hair}
          />
          {/* Retail Visor / Cap brim */}
          <path d="M21 18H43L46 21H19L21 18Z" fill={palette.accent} />
        </>
      )}
      {/* Eyes */}
      <circle cx="27.5" cy="26.5" r="1.6" fill="#0f172a" />
      <circle cx="36.5" cy="26.5" r="1.6" fill="#0f172a" />
      {isAdmin && (
        <>
          {/* Executive Glasses */}
          <rect x="23.5" y="23.5" width="7.2" height="5.6" rx="2" stroke="#ffffff" strokeWidth="1.4" fill="rgba(56,189,248,0.18)" />
          <rect x="33.3" y="23.5" width="7.2" height="5.6" rx="2" stroke="#ffffff" strokeWidth="1.4" fill="rgba(56,189,248,0.18)" />
          <line x1="30.7" y1="26.2" x2="33.3" y2="26.2" stroke="#ffffff" strokeWidth="1.3" />
        </>
      )}
      {/* Smile */}
      <path d="M28.5 31.2C30.2 33 33.8 33 35.5 31.2" stroke="#7c2d12" strokeWidth="1.6" strokeLinecap="round" />
      {/* Headset mic for cashier / badge star */}
      {!isAdmin && (
        <path d="M44 25C45.5 25 46 29 42 32" stroke="#ffffff" strokeWidth="1.6" strokeLinecap="round" />
      )}
    </svg>
  );
}

const AVATAR_TONES = [
  ['#2563eb', '#38bdf8'],
  ['#059669', '#34d399'],
  ['#7c3aed', '#f472b6'],
  ['#d97706', '#fbbf24'],
  ['#e11d48', '#fb7185'],
  ['#0284c7', '#2dd4bf'],
];

export function TeamCharacterBadge({ name = 'User', size = 40 }) {
  const uid = useId();
  const safeName = String(name || 'User').trim();
  const hash = safeName.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const [c1, c2] = AVATAR_TONES[hash % AVATAR_TONES.length];
  const initials = safeName
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'U';

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ borderRadius: '12px', flexShrink: 0 }} aria-hidden="true">
      <defs>
        <linearGradient id={`team-${uid}`} x1="0" y1="0" x2="48" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="12" fill={`url(#team-${uid})`} />
      <circle cx="39" cy="10" r="10" fill="rgba(255,255,255,0.16)" />
      <text
        x="24"
        y="29"
        textAnchor="middle"
        fill="#ffffff"
        fontSize="16"
        fontWeight="700"
        fontFamily="var(--font-display)"
      >
        {initials}
      </text>
    </svg>
  );
}

export function StoreHeroIllustration({ role = 'admin', className = '' }) {
  const uid = useId();
  const isAdmin = role === 'admin';
  return (
    <svg
      viewBox="0 0 420 280"
      fill="none"
      className={className}
      style={{ width: '100%', maxWidth: '420px', height: 'auto' }}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`card-${uid}`} x1="40" y1="30" x2="360" y2="240" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="rgba(255,255,255,0.22)" />
          <stop offset="100%" stopColor="rgba(255,255,255,0.06)" />
        </linearGradient>
        <linearGradient id={`screen-${uid}`} x1="80" y1="60" x2="260" y2="190" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#818cf8" />
        </linearGradient>
      </defs>

      {/* Ambient Floating Rings */}
      <circle cx="348" cy="54" r="42" fill="rgba(255,255,255,0.09)" />
      <circle cx="62" cy="222" r="32" fill="rgba(56,189,248,0.16)" />

      {/* Glass POS Terminal Backdrop */}
      <rect x="44" y="34" width="318" height="200" rx="22" fill={`url(#card-${uid})`} stroke="rgba(255,255,255,0.26)" strokeWidth="1.5" />

      {/* Terminal Display */}
      <rect x="66" y="56" width="186" height="122" rx="14" fill="rgba(15,23,42,0.72)" stroke="rgba(255,255,255,0.18)" />
      <rect x="80" y="72" width="76" height="10" rx="5" fill={`url(#screen-${uid})`} />
      <rect x="80" y="92" width="156" height="6" rx="3" fill="rgba(255,255,255,0.2)" />
      {/* Mini Bar Chart on POS Screen */}
      <rect x="84" y="138" width="16" height="24" rx="4" fill="#38bdf8" />
      <rect x="108" y="122" width="16" height="40" rx="4" fill="#60a5fa" />
      <rect x="132" y="110" width="16" height="52" rx="4" fill="#34d399" />
      <rect x="156" y="128" width="16" height="34" rx="4" fill="#a78bfa" />
      <rect x="180" y="102" width="16" height="60" rx="4" fill="#fbbf24" />
      <rect x="204" y="116" width="16" height="46" rx="4" fill="#fb7185" />

      {/* Floating Receipt Card */}
      <g>
        <rect x="268" y="48" width="114" height="142" rx="14" fill="#ffffff" />
        <rect x="284" y="66" width="52" height="8" rx="4" fill="#0f172a" />
        <rect x="284" y="82" width="82" height="5" rx="2.5" fill="#cbd5e1" />
        <line x1="282" y1="98" x2="366" y2="98" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="4 3" />
        <rect x="284" y="110" width="44" height="6" rx="3" fill="#94a3b8" />
        <rect x="342" y="110" width="24" height="6" rx="3" fill="#0f172a" />
        <rect x="284" y="126" width="52" height="6" rx="3" fill="#94a3b8" />
        <rect x="342" y="126" width="24" height="6" rx="3" fill="#0f172a" />
        <rect x="284" y="148" width="82" height="22" rx="8" fill={isAdmin ? '#2563eb' : '#059669'} />
        <text x="325" y="163" textAnchor="middle" fill="#ffffff" fontSize="9.5" fontWeight="700" fontFamily="monospace">
          PAID ✓
        </text>
      </g>

      {/* Character Clerk / Commander */}
      <g transform="translate(88, 138)">
        {/* Body */}
        <path d="M16 112C16 84 32 72 54 72C76 72 92 84 92 112H16Z" fill={isAdmin ? '#1e293b' : '#065f46'} />
        <path d="M42 74L54 90L66 74H42Z" fill="#ffffff" />
        {/* Head */}
        <circle cx="54" cy="46" r="21" fill="#f6c7a6" />
        <path d="M33 44C33 28 43 20 54 20C67 20 75 28 75 44C69 36 62 34 54 34C46 34 39 36 33 44Z" fill="#1e293b" />
        <circle cx="46" cy="46" r="2.5" fill="#0f172a" />
        <circle cx="62" cy="46" r="2.5" fill="#0f172a" />
        {isAdmin ? (
          <>
            <rect x="39" y="41" width="13" height="10" rx="3" stroke="#ffffff" strokeWidth="2" fill="rgba(56,189,248,0.22)" />
            <rect x="56" y="41" width="13" height="10" rx="3" stroke="#ffffff" strokeWidth="2" fill="rgba(56,189,248,0.22)" />
          </>
        ) : (
          <path d="M35 32H73L77 37H31L35 32Z" fill="#fbbf24" />
        )}
        <path d="M47 55C50 58.5 58 58.5 61 55" stroke="#7c2d12" strokeWidth="2.2" strokeLinecap="round" />
        {/* Waving Hand + Scanner/Tablet */}
        <circle cx="96" cy="76" r="8" fill="#f6c7a6" />
        <rect x="92" y="54" width="22" height="28" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.8" />
        <rect x="96" y="60" width="14" height="10" rx="2" fill="#38bdf8" fillOpacity="0.6" />
      </g>

      {/* Live Badge */}
      <rect x="210" y="204" width="140" height="34" rx="17" fill="#0f172a" stroke="rgba(255,255,255,0.28)" />
      <circle cx="229" cy="221" r="5" fill="#34d399" />
      <text x="242" y="225" fill="#ffffff" fontSize="11" fontWeight="600" fontFamily="sans-serif">
        {isAdmin ? 'Admin Command' : 'Fast Checkout'}
      </text>
    </svg>
  );
}

export function EmptyCartCharacter({ size = 150 }) {
  return (
    <svg width={size} height={size * 0.85} viewBox="0 0 180 150" fill="none" aria-hidden="true">
      <ellipse cx="90" cy="134" rx="58" ry="8" fill="var(--accent-soft)" />
      {/* Friendly Shop Assistant Bot / Character */}
      <rect x="54" y="44" width="72" height="58" rx="18" fill="var(--surface-muted)" stroke="var(--border-strong)" strokeWidth="2.5" />
      <rect x="64" y="56" width="52" height="30" rx="10" fill="var(--accent-gradient)" />
      <circle cx="80" cy="71" r="3.5" fill="#ffffff" />
      <circle cx="100" cy="71" r="3.5" fill="#ffffff" />
      <path d="M84 79C87 82 93 82 96 79" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      {/* Antenna */}
      <line x1="90" y1="44" x2="90" y2="28" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
      <circle cx="90" cy="24" r="5" fill="var(--accent-2)" />
      {/* Basket */}
      <path d="M46 100H134L126 126H54L46 100Z" fill="var(--accent-soft)" stroke="var(--accent)" strokeWidth="2.2" strokeLinejoin="round" />
      <line x1="72" y1="106" x2="74" y2="120" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
      <line x1="90" y1="106" x2="90" y2="120" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
      <line x1="108" y1="106" x2="106" y2="120" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" />
      {/* Floating Sparkles */}
      <circle cx="34" cy="54" r="3" fill="var(--accent-2)" />
      <circle cx="148" cy="46" r="4" fill="var(--accent)" opacity="0.65" />
    </svg>
  );
}

export function LostPageCharacter({ size = 220 }) {
  return (
    <svg width={size} height={size * 0.78} viewBox="0 0 240 186" fill="none" aria-hidden="true">
      <ellipse cx="120" cy="166" rx="82" ry="11" fill="var(--accent-soft)" />
      {/* Tangled Receipt Ribbon */}
      <path
        d="M36 144C58 144 64 114 86 114C108 114 110 144 134 144C158 144 168 118 196 126"
        stroke="var(--accent-2)"
        strokeWidth="3"
        strokeDasharray="6 5"
        strokeLinecap="round"
      />
      {/* Clerk Character */}
      <path d="M84 156C84 128 98 116 120 116C142 116 156 128 156 156H84Z" fill="var(--accent)" />
      <circle cx="120" cy="86" r="24" fill="#f6c7a6" />
      <path d="M96 84C96 66 107 58 120 58C134 58 144 66 144 84C137 76 129 74 120 74C111 74 103 76 96 84Z" fill="#1e293b" />
      <circle cx="112" cy="86" r="2.5" fill="#0f172a" />
      <circle cx="128" cy="86" r="2.5" fill="#0f172a" />
      <circle cx="120" cy="96" r="3" fill="#7c2d12" />
      {/* Magnifying Glass */}
      <circle cx="164" cy="78" r="18" fill="var(--surface-color)" fillOpacity="0.55" stroke="var(--accent)" strokeWidth="4" />
      <line x1="150" y1="91" x2="136" y2="106" stroke="var(--accent)" strokeWidth="4.5" strokeLinecap="round" />
      <text x="164" y="83" textAnchor="middle" fill="var(--accent)" fontSize="14" fontWeight="800" fontFamily="var(--font-mono)">?</text>
      {/* Question Marks */}
      <text x="58" y="64" fill="var(--accent)" fontSize="20" fontWeight="800" opacity="0.55">?</text>
      <text x="192" y="48" fill="var(--accent-2)" fontSize="16" fontWeight="800" opacity="0.65">?</text>
    </svg>
  );
}

export function ProductFallbackGraphic({ label = 'SKU', className = '' }) {
  return (
    <div
      className={`d-flex flex-column align-items-center justify-content-center w-100 h-100 ${className}`}
      style={{
        background: 'linear-gradient(135deg, var(--accent-soft), var(--surface-muted))',
        color: 'var(--accent)',
      }}
    >
      <svg width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M24 6L40 15V33L24 42L8 33V15L24 6Z" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" />
        <path d="M8 15L24 24L40 15" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M24 24V42" stroke="currentColor" strokeWidth="2.2" />
      </svg>
      <span className="font-mono-num mt-1" style={{ fontSize: '0.68rem', fontWeight: 700, opacity: 0.85 }}>
        {label}
      </span>
    </div>
  );
}
