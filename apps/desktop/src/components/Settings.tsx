import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import logoSrc from '../assets/avatar.png';
import type { ExportFormat } from '../utils/export';
import './Settings.css';

interface SettingsProps {
  onClose: () => void;
  onClearAll: () => void;
  onExport: (format: ExportFormat) => void | Promise<void>;
  onExportFiltered?: (format: ExportFormat) => void | Promise<void>;
  onImport: (file: File, mode?: 'merge' | 'replace') => void | Promise<void>;
  onImportDialog?: (mode?: 'merge' | 'replace') => void | Promise<void>;
  onDedupe: () => void;
  filteredCount?: number;
  stats: {
    total: number;
    pinned: number;
    favorites: number;
    totalCopies: number;
  };
  isDarkMode?: boolean;
  onThemeChange?: (dark: boolean) => void;
}

interface SettingsState {
  alwaysOnTop: boolean;
  darkMode: boolean;
  compactMode: boolean;
  notifications: boolean;
}

const STORAGE_KEY = 'clipbook_settings';

const WHATS_NEW = [
  {
    version: '1.2.0',
    date: '2026-08-04',
    items: [
      'Restored warm-mono design system (cream + dark cards)',
      'Fixed dark mode toggle layout and header alignment',
      'Theme toggle always available and synced with Settings',
      'Improved clip card meta layout and action buttons',
      'Responsive compact grid columns',
    ],
  },
  {
    version: '1.1.0',
    date: '2026-04-08',
    items: [
      'Multi-format export: JSON, Markdown, plain text, and CSV',
      'Native save/open dialogs for export and import',
      'System clipboard auto-capture (works while minimized)',
      'Remove duplicate clips in one tap',
      'Export only the current filtered view',
      'Open links and email addresses from clip detail',
      'Export a single clip from the detail view',
      'System notifications when a clip is auto-captured',
      'Import merge mode skips existing content',
    ],
  },
  {
    version: '1.0.0',
    date: '2026-05-15',
    items: [
      'Core clip management: add, edit, delete, duplicate',
      'Pin, favorite, search, filter, and sort',
      'Light / dark mode and compact density',
      'System tray + global Alt+D shortcut',
      'Frameless always-on-top window',
    ],
  },
];

function loadSettings(): SettingsState {
  const defaults: SettingsState = {
    alwaysOnTop: true,
    darkMode: false,
    compactMode: false,
    notifications: true,
  };
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return defaults;
    const parsed = JSON.parse(stored) as Partial<SettingsState>;
    return {
      alwaysOnTop: parsed.alwaysOnTop !== false,
      darkMode: Boolean(parsed.darkMode),
      compactMode: Boolean(parsed.compactMode),
      notifications: parsed.notifications !== false,
    };
  } catch {
    return defaults;
  }
}

function saveSettings(settings: SettingsState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}

function applyTheme(dark: boolean) {
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
}

function applyCompact(compact: boolean) {
  document.documentElement.setAttribute('data-density', compact ? 'compact' : 'normal');
}

const EXPORT_FORMATS: { format: ExportFormat; label: string; desc: string }[] = [
  { format: 'json', label: 'Export as JSON', desc: 'Full backup — re-importable' },
  { format: 'markdown', label: 'Export as Markdown', desc: 'Readable .md document' },
  { format: 'txt', label: 'Export as Text', desc: 'Plain text dump' },
  { format: 'csv', label: 'Export as CSV', desc: 'Spreadsheet-friendly' },
];

export function Settings({
  onClose,
  onClearAll,
  onExport,
  onExportFiltered,
  onImport,
  onImportDialog,
  onDedupe,
  filteredCount,
  stats,
  isDarkMode,
  onThemeChange,
}: SettingsProps) {
  const [settings, setSettings] = useState<SettingsState>(loadSettings);
  const [autoStart, setAutoStart] = useState(false);
  const [hideOnBlur, setHideOnBlurState] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [whatsNewOpen, setWhatsNewOpen] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Keep dark mode in sync when header toggle changes (do not overwrite other keys)
  useEffect(() => {
    if (typeof isDarkMode !== 'boolean') return;
    setSettings((prev) => {
      if (prev.darkMode === isDarkMode) return prev;
      const updated = { ...prev, darkMode: isDarkMode };
      saveSettings(updated);
      return updated;
    });
  }, [isDarkMode]);

  useEffect(() => {
    applyTheme(settings.darkMode);
    applyCompact(settings.compactMode);
  }, [settings.darkMode, settings.compactMode]);

  useEffect(() => {
    window.clipbook?.getAutoStart().then(setAutoStart).catch(() => {});
    window.clipbook?.getHideOnBlur().then(setHideOnBlurState).catch(() => {});
    // Manual clips only — keep Electron auto-capture off
    window.clipbook?.setAutoClipboard?.(false).catch(() => {});
  }, []);

  useEffect(() => {
    window.clipbook?.setAlwaysOnTop(settings.alwaysOnTop).catch(() => {});
  }, [settings.alwaysOnTop]);

  const toggle = (key: keyof SettingsState) => {
    const updated = { ...settings, [key]: !settings[key] };
    setSettings(updated);
    saveSettings(updated);
    if (key === 'darkMode') {
      applyTheme(updated.darkMode);
      queueMicrotask(() => onThemeChange?.(updated.darkMode));
    }
    if (key === 'compactMode') {
      applyCompact(updated.compactMode);
    }
    if (key === 'alwaysOnTop') {
      window.clipbook?.setAlwaysOnTop(updated.alwaysOnTop).catch(() => {});
    }
  };

  const toggleAutoStart = async () => {
    const next = !autoStart;
    setAutoStart(next);
    try {
      if (window.clipbook?.setAutoStart) {
        const result = await window.clipbook.setAutoStart(next);
        setAutoStart(Boolean(result));
      }
    } catch {
      setAutoStart(!next);
    }
  };

  const toggleHideOnBlur = async () => {
    const next = !hideOnBlur;
    setHideOnBlurState(next);
    try {
      if (window.clipbook?.setHideOnBlur) {
        const result = await window.clipbook.setHideOnBlur(next);
        setHideOnBlurState(Boolean(result));
      }
    } catch {
      setHideOnBlurState(!next);
    }
  };

  const handleImportClick = () => {
    if (onImportDialog && window.clipbook?.openFile) {
      void onImportDialog('merge');
      return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) void onImport(file, 'merge');
    e.target.value = '';
  };

  const handleFeedback = () => {
    const subject = encodeURIComponent('Clipbook feedback');
    const body = encodeURIComponent('Hi — here is some feedback about Clipbook:\n\n');
    const mailto = `mailto:feedback@clipbook.app?subject=${subject}&body=${body}`;
    if (window.clipbook?.openExternal) {
      void window.clipbook.openExternal(mailto);
    } else {
      window.open(mailto, '_blank');
    }
  };

  const showFilteredExport = typeof filteredCount === 'number'
    && filteredCount > 0
    && filteredCount < stats.total
    && onExportFiltered;

  return createPortal(
    <div className="settings-overlay" onClick={onClose}>
      <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
        <div className="settings-inner">
          <button className="settings-close" onClick={onClose} aria-label="Close">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </button>

          <div className="settings-profile">
            <div className="settings-profile__bg" />
            <div className="settings-profile__glass">
              <div className="settings-avatar">
                <img src={logoSrc} alt="Clipbook" className="settings-avatar__logo" />
              </div>
              <h2 className="settings-name">Clipbook</h2>
              <p className="settings-email">Your clipboard, organized</p>

              <div className="settings-stats">
                <div className="settings-stat">
                  <div className="settings-stat__value">{stats.total}</div>
                  <div className="settings-stat__label">Clips</div>
                </div>
                <div className="settings-stat">
                  <div className="settings-stat__value">{stats.pinned}</div>
                  <div className="settings-stat__label">Pinned</div>
                </div>
                <div className="settings-stat">
                  <div className="settings-stat__value">{stats.favorites}</div>
                  <div className="settings-stat__label">Favorites</div>
                </div>
                <div className="settings-stat">
                  <div className="settings-stat__value">{stats.totalCopies}</div>
                  <div className="settings-stat__label">Copies</div>
                </div>
              </div>
            </div>
          </div>

          <div className="settings-section-label">Preferences</div>
          <div className="settings-section">
            <div
              className="settings-item settings-item--toggle"
              role="switch"
              aria-checked={settings.alwaysOnTop}
              tabIndex={0}
              onClick={() => toggle('alwaysOnTop')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle('alwaysOnTop'); } }}
            >
              <div className="settings-item__left">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2L11 6.5L16 7L12.5 10.5L13.5 15.5L9 13L4.5 15.5L5.5 10.5L2 7L7 6.5L9 2Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/></svg>
                <div>
                  <div className="settings-item__title">Always on Top</div>
                  <div className="settings-item__desc">Keep window above all others</div>
                </div>
              </div>
              <span className={`settings-toggle ${settings.alwaysOnTop ? 'settings-toggle--on' : ''}`} aria-hidden="true">
                <span className="settings-toggle__knob" />
              </span>
            </div>

            <div
              className="settings-item settings-item--toggle"
              role="switch"
              aria-checked={autoStart}
              tabIndex={0}
              onClick={() => { void toggleAutoStart(); }}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); void toggleAutoStart(); } }}
            >
              <div className="settings-item__left">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="7" stroke="currentColor" strokeWidth="1.3"/><path d="M9 5V9L11.5 11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                <div>
                  <div className="settings-item__title">Run at startup</div>
                  <div className="settings-item__desc">Launch in background when Windows starts</div>
                </div>
              </div>
              <span className={`settings-toggle ${autoStart ? 'settings-toggle--on' : ''}`} aria-hidden="true">
                <span className="settings-toggle__knob" />
              </span>
            </div>

            <div
              className="settings-item settings-item--toggle"
              role="switch"
              aria-checked={hideOnBlur}
              tabIndex={0}
              onClick={() => { void toggleHideOnBlur(); }}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); void toggleHideOnBlur(); } }}
            >
              <div className="settings-item__left">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="3" width="14" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.3"/><path d="M6 16H12M9 13V16" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                <div>
                  <div className="settings-item__title">Hide when I switch apps</div>
                  <div className="settings-item__desc">Auto-minimize on focus loss</div>
                </div>
              </div>
              <span className={`settings-toggle ${hideOnBlur ? 'settings-toggle--on' : ''}`} aria-hidden="true">
                <span className="settings-toggle__knob" />
              </span>
            </div>

            <div
              className="settings-item settings-item--toggle"
              role="switch"
              aria-checked={settings.darkMode}
              tabIndex={0}
              onClick={() => toggle('darkMode')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle('darkMode'); } }}
            >
              <div className="settings-item__left">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  {settings.darkMode ? (
                    <path d="M14 10.5C13 11 11.8 11.3 10.5 11.3C7.5 11.3 5 8.8 5 5.8C5 4.5 5.3 3.3 5.8 2.3C3 3 1 5.5 1 8.5C1 12 4 15 7.5 15C10.5 15 13 13 14 10.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
                  ) : (
                    <><circle cx="9" cy="9" r="3.5" stroke="currentColor" strokeWidth="1.3"/><path d="M9 2V4M9 14V16M2 9H4M14 9H16M4.2 4.2L5.6 5.6M12.4 12.4L13.8 13.8M4.2 13.8L5.6 12.4M12.4 5.6L13.8 4.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></>
                  )}
                </svg>
                <div>
                  <div className="settings-item__title">Dark Mode</div>
                  <div className="settings-item__desc">{settings.darkMode ? 'Enabled' : 'Light mode active'}</div>
                </div>
              </div>
              <span className={`settings-toggle ${settings.darkMode ? 'settings-toggle--on' : ''}`} aria-hidden="true">
                <span className="settings-toggle__knob" />
              </span>
            </div>

            <div
              className="settings-item settings-item--toggle"
              role="switch"
              aria-checked={settings.compactMode}
              tabIndex={0}
              onClick={() => toggle('compactMode')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle('compactMode'); } }}
            >
              <div className="settings-item__left">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="3" width="14" height="3" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="2" y="8" width="14" height="3" rx="1" stroke="currentColor" strokeWidth="1.3"/><rect x="2" y="13" width="14" height="3" rx="1" stroke="currentColor" strokeWidth="1.3"/></svg>
                <div>
                  <div className="settings-item__title">Compact Mode</div>
                  <div className="settings-item__desc">Smaller cards, more density</div>
                </div>
              </div>
              <span className={`settings-toggle ${settings.compactMode ? 'settings-toggle--on' : ''}`} aria-hidden="true">
                <span className="settings-toggle__knob" />
              </span>
            </div>

            <div
              className="settings-item settings-item--toggle"
              role="switch"
              aria-checked={settings.notifications}
              tabIndex={0}
              onClick={() => toggle('notifications')}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle('notifications'); } }}
            >
              <div className="settings-item__left">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M14 11V7C14 4.5 12 2.5 9 2.5C6 2.5 4 4.5 4 7V11L2 13H16L14 11Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/><path d="M7 14C7 15 8 16 9 16C10 16 11 15 11 14" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
                <div>
                  <div className="settings-item__title">Notifications</div>
                  <div className="settings-item__desc">Show toasts for actions</div>
                </div>
              </div>
              <span className={`settings-toggle ${settings.notifications ? 'settings-toggle--on' : ''}`} aria-hidden="true">
                <span className="settings-toggle__knob" />
              </span>
            </div>
          </div>

          <div className="settings-section-label">Data</div>
          <div className="settings-section">
            <button className="settings-row" onClick={() => setExportOpen((v) => !v)}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 11V2M9 11L6 8M9 11L12 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/><path d="M3 12V14C3 15 4 16 5 16H13C14 16 15 15 15 14V12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
              <span>Export clips</span>
              <svg
                className="settings-row__arrow"
                width="14"
                height="14"
                viewBox="0 0 14 14"
                fill="none"
                style={{ transform: exportOpen ? 'rotate(90deg)' : undefined, transition: 'transform 0.2s' }}
              >
                <path d="M5 3L9 7L5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>

            {exportOpen && (
              <div className="settings-export-menu">
                {EXPORT_FORMATS.map((f) => (
                  <button
                    key={f.format}
                    className="settings-export-option"
                    onClick={() => void onExport(f.format)}
                    disabled={stats.total === 0}
                  >
                    <div className="settings-export-option__label">{f.label}</div>
                    <div className="settings-export-option__desc">{f.desc}</div>
                  </button>
                ))}
                {showFilteredExport && (
                  <>
                    <div className="settings-export-divider">Current view ({filteredCount})</div>
                    {EXPORT_FORMATS.map((f) => (
                      <button
                        key={`filtered-${f.format}`}
                        className="settings-export-option"
                        onClick={() => void onExportFiltered?.(f.format)}
                      >
                        <div className="settings-export-option__label">Filtered · {f.label.replace('Export as ', '')}</div>
                        <div className="settings-export-option__desc">Only matching clips</div>
                      </button>
                    ))}
                  </>
                )}
              </div>
            )}

            <button className="settings-row" onClick={handleImportClick}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M9 2V11M9 11L6 8M9 11L12 8" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" transform="rotate(180 9 6.5)"/><path d="M3 12V14C3 15 4 16 5 16H13C14 16 15 15 15 14V12" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
              <span>Import clips (.json)</span>
              <svg className="settings-row__arrow" width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 3L9 7L5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              style={{ display: 'none' }}
              onChange={handleFileChange}
            />

            <button className="settings-row" onClick={onDedupe} disabled={stats.total < 2}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M4 5H14M6 5V3.5C6 3.22 6.22 3 6.5 3H11.5C11.78 3 12 3.22 12 3.5V5M5 8H13M6.5 11H11.5M7.5 14H10.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/><path d="M3 8L5 5M15 8L13 5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
              <span>Remove duplicates</span>
              <svg className="settings-row__arrow" width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 3L9 7L5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>

            {!confirmClear ? (
              <button className="settings-row settings-row--danger" onClick={() => setConfirmClear(true)}>
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><path d="M3 5H15M6 5V3.5C6 3.22 6.22 3 6.5 3H11.5C11.78 3 12 3.22 12 3.5V5M7 8V13M11 8V13M4.5 5L5.25 14.5C5.28 14.78 5.5 15 5.78 15H12.22C12.5 15 12.72 14.78 12.75 14.5L13.5 5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/></svg>
                <span>Clear all clips</span>
                <svg className="settings-row__arrow" width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 3L9 7L5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </button>
            ) : (
              <div className="settings-confirm">
                <span className="settings-confirm__text">Delete all {stats.total} clips?</span>
                <button className="settings-confirm__cancel" onClick={() => setConfirmClear(false)}>Cancel</button>
                <button className="settings-confirm__yes" onClick={() => { setConfirmClear(false); onClearAll(); }}>Delete</button>
              </div>
            )}
          </div>

          <div className="settings-section-label">About</div>
          <div className="settings-section">
            <button className="settings-row" onClick={() => setWhatsNewOpen(true)}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><circle cx="9" cy="9" r="6" stroke="currentColor" strokeWidth="1.3"/><path d="M9 6V10M9 12V12.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/></svg>
              <span>What's new</span>
              <svg className="settings-row__arrow" width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 3L9 7L5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>

            <button className="settings-row" onClick={handleFeedback}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none"><rect x="2" y="3" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.3"/><path d="M5 7H13M5 10H10" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>
              <span>Send feedback</span>
              <svg className="settings-row__arrow" width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M5 3L9 7L5 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
            </button>
          </div>

          <div className="settings-version">Clipbook v1.0.2 · Alt+D to toggle</div>
        </div>
      </div>

      {whatsNewOpen && (
        <div className="whats-new-overlay" onClick={() => setWhatsNewOpen(false)}>
          <div className="whats-new-panel" onClick={(e) => e.stopPropagation()}>
            <div className="whats-new-header">
              <h3>What's new</h3>
              <button className="settings-close" onClick={() => setWhatsNewOpen(false)} aria-label="Close">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </button>
            </div>
            <div className="whats-new-body">
              {WHATS_NEW.map((release) => (
                <div key={release.version} className="whats-new-release">
                  <div className="whats-new-release__meta">
                    <span className="whats-new-version">v{release.version}</span>
                    <span className="whats-new-date">{release.date}</span>
                  </div>
                  <ul className="whats-new-list">
                    {release.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
