export type ThemeId =
  | 'lumen-daylight'
  | 'midnight-obsidian'
  | 'emerald-atelier'
  | 'cyber-sunset'
  | 'nordic-frost'
  | 'royal-espresso';

export type FontPackId = 'geometric' | 'tech-mono' | 'editorial';

export type ThemeDefinition = {
  id: ThemeId;
  name: string;
  tagline: string;
  isDark: boolean;
  preview: {
    bg: string;
    sidebar: string;
    surface: string;
    accent: string;
    secondary: string;
  };
  chartColors: {
    primary: string;
    secondary: string;
    tertiary: string;
    quaternary: string;
    grid: string;
    text: string;
  };
};

export const THEMES: ThemeDefinition[] = [
  {
    id: 'lumen-daylight',
    name: 'Lumen Daylight',
    tagline: 'Crisp porcelain & cobalt executive SaaS',
    isDark: false,
    preview: {
      bg: '#f2f5fc',
      sidebar: '#141c33',
      surface: '#ffffff',
      accent: '#2563eb',
      secondary: '#0ea5e9',
    },
    chartColors: {
      primary: '#2563eb',
      secondary: '#0ea5e9',
      tertiary: '#10b981',
      quaternary: '#8b5cf6',
      grid: 'rgba(15, 23, 42, 0.08)',
      text: '#475569',
    },
  },
  {
    id: 'midnight-obsidian',
    name: 'Midnight Obsidian',
    tagline: 'Deep space slate & electric cyan glow',
    isDark: true,
    preview: {
      bg: '#060918',
      sidebar: '#0b1126',
      surface: '#0f172a',
      accent: '#38bdf8',
      secondary: '#818cf8',
    },
    chartColors: {
      primary: '#38bdf8',
      secondary: '#818cf8',
      tertiary: '#34d399',
      quaternary: '#f472b6',
      grid: 'rgba(148, 163, 184, 0.14)',
      text: '#94a3b8',
    },
  },
  {
    id: 'emerald-atelier',
    name: 'Emerald Atelier',
    tagline: 'Botanical ivory, forest velvet & gold',
    isDark: false,
    preview: {
      bg: '#f4f7f4',
      sidebar: '#0d2b22',
      surface: '#ffffff',
      accent: '#059669',
      secondary: '#d97706',
    },
    chartColors: {
      primary: '#059669',
      secondary: '#d97706',
      tertiary: '#0d9488',
      quaternary: '#65a30d',
      grid: 'rgba(6, 78, 59, 0.09)',
      text: '#3f5e53',
    },
  },
  {
    id: 'cyber-sunset',
    name: 'Cyber Sunset',
    tagline: 'Velvet plum, coral flame & violet aura',
    isDark: true,
    preview: {
      bg: '#11081c',
      sidebar: '#190c29',
      surface: '#1f1133',
      accent: '#fb7185',
      secondary: '#f59e0b',
    },
    chartColors: {
      primary: '#fb7185',
      secondary: '#f59e0b',
      tertiary: '#c084fc',
      quaternary: '#38bdf8',
      grid: 'rgba(244, 114, 182, 0.14)',
      text: '#d8b4fe',
    },
  },
  {
    id: 'nordic-frost',
    name: 'Nordic Frost',
    tagline: 'Arctic ice glassmorphism & fjord teal',
    isDark: false,
    preview: {
      bg: '#ecf4f8',
      sidebar: '#0f2937',
      surface: '#f9fdff',
      accent: '#0284c7',
      secondary: '#14b8a6',
    },
    chartColors: {
      primary: '#0284c7',
      secondary: '#14b8a6',
      tertiary: '#6366f1',
      quaternary: '#0ea5e9',
      grid: 'rgba(14, 116, 144, 0.1)',
      text: '#3b6275',
    },
  },
  {
    id: 'royal-espresso',
    name: 'Royal Espresso',
    tagline: 'Boutique charcoal, copper & warm amber',
    isDark: true,
    preview: {
      bg: '#120e0c',
      sidebar: '#1b1410',
      surface: '#211914',
      accent: '#f59e0b',
      secondary: '#fb923c',
    },
    chartColors: {
      primary: '#f59e0b',
      secondary: '#fb923c',
      tertiary: '#34d399',
      quaternary: '#facc15',
      grid: 'rgba(251, 191, 36, 0.14)',
      text: '#d6c2b2',
    },
  },
];

export const FONT_PACKS: {
  id: FontPackId;
  name: string;
  description: string;
  displaySample: string;
}[] = [
  {
    id: 'geometric',
    name: 'Lumen Geometric',
    description: 'Outfit + Plus Jakarta Sans — crisp modern SaaS balance',
    displaySample: 'Aa Bb 123',
  },
  {
    id: 'tech-mono',
    name: 'Cyber Terminal',
    description: 'Space Grotesk + JetBrains Mono — sharp fintech precision',
    displaySample: '0x POS #99',
  },
  {
    id: 'editorial',
    name: 'Boutique Editorial',
    description: 'Playfair Display + Plus Jakarta Sans — luxury retail craft',
    displaySample: 'Atelier №1',
  },
];

export const getThemeById = (id?: string | null): ThemeDefinition =>
  THEMES.find((theme) => theme.id === id) || THEMES[0];

export const resolveThemeId = (settings: { theme?: string; darkMode?: boolean }): ThemeId => {
  if (settings?.theme && THEMES.some((item) => item.id === settings.theme)) {
    const chosen = getThemeById(settings.theme);
    if (settings.darkMode === true && !chosen.isDark) {
      return 'midnight-obsidian';
    }
    if (settings.darkMode === false && chosen.isDark) {
      return 'lumen-daylight';
    }
    return chosen.id;
  }

  return settings?.darkMode ? 'midnight-obsidian' : 'lumen-daylight';
};

export const applyThemeSettings = (settings: {
  theme?: string;
  darkMode?: boolean;
  fontPack?: string;
  glassEffects?: boolean;
  animationsEnabled?: boolean;
  compactDensity?: boolean;
}) => {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const themeId = resolveThemeId(settings);
  const theme = getThemeById(themeId);
  const fontPack = FONT_PACKS.some((f) => f.id === settings?.fontPack)
    ? settings.fontPack!
    : 'geometric';

  root.setAttribute('data-theme', theme.id);
  root.setAttribute('data-font', fontPack);
  root.classList.toggle('theme-dark', theme.isDark);
  root.classList.toggle('fx-glass-off', settings?.glassEffects === false);
  root.classList.toggle('fx-motion-off', settings?.animationsEnabled === false);
  root.classList.toggle('ui-compact', settings?.compactDensity === true);
};

export const formatCurrency = (value: number | string | null | undefined, currency = 'Rs') => {
  const num = Number(value || 0);
  const prefix = (currency || 'Rs').trim() || 'Rs';
  return `${prefix} ${num.toLocaleString()}`;
};
