import { useEffect, useState } from 'react';
import { Check, Palette, Save, Sliders, Sparkles, Type } from 'lucide-react';
import Swal from 'sweetalert2';
import SectionCard from '../components/SectionCard.jsx';
import SettingSwitch from '../components/SettingSwitch.jsx';
import { DEFAULT_SETTINGS, SETTINGS_KEY } from '../lib/auth.ts';
import { applyThemeSettings, FONT_PACKS, getThemeById, resolveThemeId, THEMES } from '../lib/theme.ts';

export default function SettingsPage() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    const stored = window.localStorage.getItem(SETTINGS_KEY);
    if (stored) {
      try {
        setSettings({ ...DEFAULT_SETTINGS, ...JSON.parse(stored) });
      } catch {
        setSettings(DEFAULT_SETTINGS);
      }
    }
  }, []);

  const persistAndApply = (nextSettings, showToast = false) => {
    setSettings(nextSettings);
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(nextSettings));
    applyThemeSettings(nextSettings);
    window.dispatchEvent(new Event('lumensoft:settings'));
    if (showToast) {
      Swal.fire('Saved', 'Settings & theme preferences updated successfully.', 'success');
    }
  };

  const activeThemeId = resolveThemeId(settings);

  const handleSelectTheme = (theme) => {
    persistAndApply({
      ...settings,
      theme: theme.id,
      darkMode: theme.isDark,
    });
  };

  const handleToggleDark = (checked) => {
    const current = getThemeById(activeThemeId);
    const nextTheme = checked
      ? current.isDark
        ? current.id
        : 'midnight-obsidian'
      : current.isDark
        ? 'lumen-daylight'
        : current.id;
    persistAndApply({
      ...settings,
      darkMode: checked,
      theme: nextTheme,
    });
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Theme Studio Gallery */}
      <SectionCard
        title="Theme Studio & Visual Atmosphere"
        subtitle="Choose a curated color theme, typography personality, and surface effects"
        action={
          <span className="pill-badge pill-accent">
            <Palette size={13} /> {getThemeById(activeThemeId).name}
          </span>
        }
      >
        <div className="row g-3 mb-4">
          {THEMES.map((theme) => {
            const selected = theme.id === activeThemeId;
            return (
              <div className="col-12 col-sm-6 col-lg-4" key={theme.id}>
                <button
                  type="button"
                  className={`theme-swatch-card w-100 h-100 ${selected ? 'selected' : ''}`}
                  onClick={() => handleSelectTheme(theme)}
                >
                  {/* Mini App Mockup Preview */}
                  <div
                    className="rounded-3 p-2 mb-3 d-flex gap-2"
                    style={{
                      background: theme.preview.bg,
                      height: 76,
                      border: '1px solid rgba(128,128,128,0.18)',
                    }}
                  >
                    <div
                      className="rounded-2"
                      style={{
                        width: 26,
                        background: theme.preview.sidebar,
                      }}
                    />
                    <div className="flex-fill d-flex flex-column gap-1">
                      <div
                        className="rounded-2 d-flex align-items-center justify-content-between px-2"
                        style={{ height: 18, background: theme.preview.surface }}
                      >
                        <span style={{ width: 28, height: 5, borderRadius: 4, background: theme.preview.accent }} />
                        <span style={{ width: 10, height: 10, borderRadius: '50%', background: theme.preview.secondary }} />
                      </div>
                      <div className="d-flex gap-1 flex-fill">
                        <div
                          className="rounded-2 flex-fill"
                          style={{ background: theme.preview.accent, opacity: 0.9 }}
                        />
                        <div className="rounded-2 flex-fill" style={{ background: theme.preview.surface }} />
                        <div className="rounded-2 flex-fill" style={{ background: theme.preview.surface }} />
                      </div>
                    </div>
                  </div>

                  <div className="d-flex align-items-center justify-content-between">
                    <div>
                      <div className="fw-bold d-flex align-items-center gap-2">
                        <span>{theme.name}</span>
                        <span
                          className="badge rounded-pill"
                          style={{
                            fontSize: '0.65rem',
                            background: theme.isDark ? '#0f172a' : '#e2e8f0',
                            color: theme.isDark ? '#f8fafc' : '#0f172a',
                          }}
                        >
                          {theme.isDark ? 'Dark' : 'Light'}
                        </span>
                      </div>
                      <small className="text-muted">{theme.tagline}</small>
                    </div>
                    {selected ? (
                      <span
                        className="d-inline-grid rounded-circle"
                        style={{
                          width: 26,
                          height: 26,
                          placeItems: 'center',
                          background: 'var(--accent)',
                          color: 'var(--accent-contrast)',
                        }}
                      >
                        <Check size={14} />
                      </span>
                    ) : null}
                  </div>
                </button>
              </div>
            );
          })}
        </div>

        {/* Typography Pack Selector */}
        <div className="border-top pt-4" style={{ borderColor: 'var(--border-color)' }}>
          <h6 className="fw-bold mb-3 d-flex align-items-center gap-2">
            <Type size={16} style={{ color: 'var(--accent)' }} /> Typography & Character Font Pack
          </h6>
          <div className="row g-3">
            {FONT_PACKS.map((pack) => {
              const selected = (settings.fontPack || 'geometric') === pack.id;
              return (
                <div className="col-12 col-md-4" key={pack.id}>
                  <button
                    type="button"
                    className={`theme-swatch-card w-100 h-100 ${selected ? 'selected' : ''}`}
                    onClick={() => persistAndApply({ ...settings, fontPack: pack.id })}
                  >
                    <div className="fs-4 fw-bold mb-1" style={{ color: 'var(--accent)' }}>
                      {pack.displaySample}
                    </div>
                    <div className="fw-bold small">{pack.name}</div>
                    <small className="text-muted d-block">{pack.description}</small>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </SectionCard>

      <div className="row g-4">
        <div className="col-12 col-xl-6">
          <SectionCard
            title="Company & Receipt Identity"
            subtitle="Printed on customer receipts and workspace headers"
            footer={
              <button
                type="button"
                className="btn-accent d-inline-flex align-items-center gap-2"
                onClick={() => persistAndApply(settings, true)}
              >
                <Save size={16} /> Save All Settings
              </button>
            }
          >
            <div className="mb-3">
              <label className="form-label small fw-semibold">Company Name</label>
              <input
                className="form-control"
                value={settings.companyName}
                onChange={(e) => setSettings({ ...settings, companyName: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Currency Symbol / Code</label>
              <input
                className="form-control font-mono-num"
                value={settings.currency}
                onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
              />
            </div>
            <div className="mb-3">
              <label className="form-label small fw-semibold">Tax Rate (%)</label>
              <input
                type="number"
                className="form-control font-mono-num"
                value={settings.taxRate}
                onChange={(e) => setSettings({ ...settings, taxRate: Number(e.target.value) })}
              />
            </div>
            <div className="mb-0">
              <label className="form-label small fw-semibold">Default Discount Mode</label>
              <select
                className="form-select"
                value={settings.discountMode || 'percentage'}
                onChange={(e) => setSettings({ ...settings, discountMode: e.target.value })}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="cash">Cash / Fixed amount</option>
              </select>
            </div>
          </SectionCard>
        </div>

        <div className="col-12 col-xl-6">
          <SectionCard
            title="Effects & System Preferences"
            subtitle="Customize motion, glassmorphism, and POS terminal behavior"
            action={<Sliders size={18} style={{ color: 'var(--accent)' }} />}
          >
            <SettingSwitch
              label="Glassmorphism Blur"
              description="Enable frosted translucent glass surfaces and backdrops"
              checked={settings.glassEffects !== false}
              onChange={(e) => persistAndApply({ ...settings, glassEffects: e.target.checked })}
            />
            <SettingSwitch
              label="Motion & Micro-Animations"
              description="Smooth card lifts, floating graphics, and page transitions"
              checked={settings.animationsEnabled !== false}
              onChange={(e) => persistAndApply({ ...settings, animationsEnabled: e.target.checked })}
            />
            <SettingSwitch
              label="Compact Layout Density"
              description="Tighter spacing for high-density register displays"
              checked={settings.compactDensity === true}
              onChange={(e) => persistAndApply({ ...settings, compactDensity: e.target.checked })}
            />
            <SettingSwitch
              label="Notifications"
              description="Display real-time sale completion alerts in the topbar"
              checked={settings.notificationsEnabled !== false}
              onChange={(e) => persistAndApply({ ...settings, notificationsEnabled: e.target.checked })}
            />
            <SettingSwitch
              label="Dashboard Analytics Charts"
              description="Render interactive revenue and profit charts on Dashboard"
              checked={settings.showRecentSalesChart !== false}
              onChange={(e) => persistAndApply({ ...settings, showRecentSalesChart: e.target.checked })}
            />
            <SettingSwitch
              label="Receipt Printing"
              description="Launch print window automatically when printing receipts"
              checked={settings.printEnabled !== false}
              onChange={(e) => persistAndApply({ ...settings, printEnabled: e.target.checked })}
            />
            <SettingSwitch
              label="Item Discounts"
              description="Allow line-item percentage or cash discounts in POS"
              checked={settings.discountEnabled !== false}
              onChange={(e) => persistAndApply({ ...settings, discountEnabled: e.target.checked })}
            />
            <SettingSwitch
              label="Dark Mode"
              description="Quick-toggle between dark and light theme families"
              checked={settings.darkMode === true}
              onChange={(e) => handleToggleDark(e.target.checked)}
            />
          </SectionCard>
        </div>
      </div>

      <div className="text-center small text-muted pb-2 d-flex align-items-center justify-content-center gap-1">
        <Sparkles size={14} style={{ color: 'var(--accent)' }} />
        <span>Theme & visual changes apply immediately across both Admin and Salesperson portals.</span>
      </div>
    </div>
  );
}
