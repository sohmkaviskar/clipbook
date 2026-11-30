import { useEffect, useCallback, useState, useRef } from 'react';
import { Header } from './components/Header';
import { SearchBar } from './components/SearchBar';
import { FilterBar } from './components/FilterBar';
import { ClipGrid } from './components/ClipGrid';
import { EmptyState } from './components/EmptyState';
import { Toast } from './components/Toast';
import { Settings } from './components/Settings';
import { useClips } from './hooks/useClips';
import type { AddClipData, EditClipData } from './hooks/useClips';
import { useToast } from './hooks/useToast';
import type { ExportFormat } from './utils/export';
import type { Clip } from './types/clip';
import './App.css';

const STORAGE_KEY = 'clipbook_settings';

const SAMPLE_CLIPS: AddClipData[] = [
  { title: 'GitHub Repo', content: 'https://github.com/user/awesome-project', category: 'links' },
  { title: 'Greeting Function', content: 'const greeting = (name: string) => `Hello, ${name}!`;', category: 'code' },
  { content: 'Meeting notes: Discussed the new feature rollout timeline. Team agreed on a 2-week sprint cycle with daily standups at 9am. Design review scheduled for Thursday.', category: 'work' },
  { title: 'Contact', content: 'user@example.com', category: 'personal' },
  { title: 'Package JSON', content: '{\n  "name": "clipbook",\n  "version": "1.2.0",\n  "description": "A beautiful clipboard manager"\n}', category: 'code' },
  { content: 'Quick reminder: push the latest changes before EOD', category: 'work' },
  { title: 'CSS Snippet', content: 'border-radius: 32px;\nbackground: #1b1b1b;\npadding: 24px;', category: 'code' },
];

function notificationsEnabled(): boolean {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return true;
    const s = JSON.parse(stored);
    return s.notifications !== false;
  } catch {
    return true;
  }
}

function App() {
  const {
    clips, allClips, totalCount, stats,
    searchQuery, setSearchQuery,
    sortMode, setSortMode,
    filterMode, setFilterMode,
    addClip, editClip, togglePin, toggleFavorite,
    incrementCopyCount, duplicateClip, deleteClip, clearAll,
    dedupeClips, exportClips, exportSingleClip,
    importClips, importFromDialog,
  } = useClips();
  const { message, visible, showToast } = useToast();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return Boolean(s.darkMode);
    } catch {
      return false;
    }
  });
  const notifyRef = useRef(notificationsEnabled);

  // Keep notification preference fresh without a polling interval
  useEffect(() => {
    const sync = () => { notifyRef.current = notificationsEnabled; };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  const toast = useCallback((msg: string) => {
    notifyRef.current = notificationsEnabled;
    if (notifyRef.current()) showToast(msg);
  }, [showToast]);

  // Apply saved theme + density on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const s = JSON.parse(stored);
        const darkMode = Boolean(s.darkMode);
        setIsDarkMode(darkMode);
        document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : 'light');
        if (s.compactMode) document.documentElement.setAttribute('data-density', 'compact');
      } else {
        document.documentElement.setAttribute('data-theme', 'light');
      }
    } catch { /* ignore */ }
  }, []);

  const toggleTheme = useCallback(() => {
    setIsDarkMode((current) => {
      const next = !current;
      document.documentElement.setAttribute('data-theme', next ? 'dark' : 'light');
      try {
        const stored = localStorage.getItem(STORAGE_KEY);
        const parsed = stored ? JSON.parse(stored) : {};
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ ...parsed, darkMode: next }));
      } catch {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ darkMode: next }));
      }
      toast(next ? 'Dark mode enabled' : 'Light mode enabled');
      return next;
    });
  }, [toast]);

  const handleAddClip = useCallback((data: AddClipData) => {
    addClip(data);
    toast('Clip saved!');
  }, [addClip, toast]);

  const handleEditClip = useCallback((id: string, data: EditClipData) => {
    editClip(id, data);
    toast('Clip updated!');
  }, [editClip, toast]);

  const handleDuplicate = useCallback((id: string) => {
    duplicateClip(id);
    toast('Clip duplicated!');
  }, [duplicateClip, toast]);

  const handleCopy = useCallback(async (content: string, clipId?: string) => {
    try {
      if (window.clipbook?.writeClipboard) {
        await window.clipbook.writeClipboard(content);
      } else {
        await navigator.clipboard.writeText(content);
      }
      toast('Copied to clipboard!');
      if (clipId) {
        incrementCopyCount(clipId);
      } else {
        const clip = allClips.find((c) => c.content === content);
        if (clip) incrementCopyCount(clip.id);
      }
    } catch {
      toast('Failed to copy');
    }
  }, [toast, allClips, incrementCopyCount]);

  const handleAddSamples = useCallback(() => {
    SAMPLE_CLIPS.forEach((s) => addClip(s));
    toast('Sample clips added!');
  }, [addClip, toast]);

  const handleExport = useCallback(async (format: ExportFormat) => {
    if (allClips.length === 0) {
      toast('Nothing to export');
      return;
    }
    const result = await exportClips(format);
    if (result === 'cancelled') return;
    toast(result === 'saved' ? `Exported as ${format.toUpperCase()}` : `Downloaded ${format.toUpperCase()}`);
  }, [exportClips, allClips.length, toast]);

  const handleExportFiltered = useCallback(async (format: ExportFormat) => {
    if (clips.length === 0) {
      toast('Nothing to export');
      return;
    }
    const result = await exportClips(format, clips);
    if (result === 'cancelled') return;
    toast(`Exported ${clips.length} filtered clip${clips.length !== 1 ? 's' : ''}`);
  }, [exportClips, clips, toast]);

  const handleExportSingle = useCallback(async (clip: Clip, format: ExportFormat = 'json') => {
    const result = await exportSingleClip(clip, format);
    if (result === 'cancelled') return;
    toast(`Clip exported as ${format.toUpperCase()}`);
  }, [exportSingleClip, toast]);

  const handleImport = useCallback(async (file: File, mode: 'merge' | 'replace' = 'merge') => {
    try {
      const count = await importClips(file, mode);
      toast(`Imported ${count} clip${count !== 1 ? 's' : ''}!`);
    } catch {
      toast('Import failed — check the file format');
    }
  }, [importClips, toast]);

  const handleImportDialog = useCallback(async (mode: 'merge' | 'replace' = 'merge') => {
    try {
      const count = await importFromDialog(mode);
      if (count === null) return; // cancelled or unavailable
      toast(`Imported ${count} clip${count !== 1 ? 's' : ''}!`);
    } catch {
      toast('Import failed — check the file format');
    }
  }, [importFromDialog, toast]);

  const handleDedupe = useCallback(() => {
    const removed = dedupeClips();
    toast(removed > 0 ? `Removed ${removed} duplicate${removed !== 1 ? 's' : ''}` : 'No duplicates found');
  }, [dedupeClips, toast]);

  // Manual clips only — no system clipboard auto-capture / no global paste-to-save

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Delete' && e.shiftKey) {
        clearAll();
        toast('All clips cleared');
      }
      // Ctrl+F to focus search
      if ((e.ctrlKey || e.metaKey) && e.key === 'f') {
        e.preventDefault();
        const searchInput = document.querySelector('.search-bar__input') as HTMLInputElement;
        searchInput?.focus();
      }
      // Ctrl+E to export JSON quickly
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        void handleExport('json');
      }
      // F11 toggles fullscreen via Electron
      if (e.key === 'F11') {
        e.preventDefault();
        window.clipbook?.toggleFullScreen();
      }
      // Escape: exit fullscreen if active, else clear search / close settings
      if (e.key === 'Escape') {
        if (document.documentElement.getAttribute('data-fullscreen') === 'true') {
          window.clipbook?.exitFullScreen();
        } else if (settingsOpen) {
          setSettingsOpen(false);
        } else if (searchQuery) {
          setSearchQuery('');
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [clearAll, toast, searchQuery, setSearchQuery, handleExport, settingsOpen]);

  // Sync fullscreen state from Electron
  useEffect(() => {
    const off = window.clipbook?.onFullScreenChange((isFs) => {
      document.documentElement.setAttribute('data-fullscreen', String(isFs));
    });
    return () => { if (off) off(); };
  }, []);

  return (
    <div className="app-frame">
      <div className="app-drag-handle" data-tauri-drag-region />
      <div className="app-panel">
        <Header
          onAdd={handleAddClip}
          clipCount={totalCount}
          isDarkMode={isDarkMode}
          onToggleTheme={toggleTheme}
          onOpenSettings={() => setSettingsOpen(true)}
        />
        {totalCount > 0 && (
          <>
            <SearchBar value={searchQuery} onChange={setSearchQuery} />
            <FilterBar
              sortMode={sortMode}
              setSortMode={setSortMode}
              filterMode={filterMode}
              setFilterMode={setFilterMode}
            />
          </>
        )}
        <div className="app-panel__scroll">
          {totalCount === 0 ? (
            <EmptyState onAddSamples={handleAddSamples} />
          ) : clips.length === 0 ? (
            <div className="no-results">No clips match your filter</div>
          ) : (
            <ClipGrid
              clips={clips}
              onCopy={handleCopy}
              onDelete={deleteClip}
              onPin={togglePin}
              onFavorite={toggleFavorite}
              onDuplicate={handleDuplicate}
              onEdit={handleEditClip}
              onExport={handleExportSingle}
            />
          )}
        </div>
      </div>
      <Toast message={message} visible={visible} />
      {settingsOpen && (
        <Settings
          onClose={() => setSettingsOpen(false)}
          onClearAll={() => { clearAll(); toast('All clips cleared'); setSettingsOpen(false); }}
          onExport={handleExport}
          onExportFiltered={handleExportFiltered}
          onImport={handleImport}
          onImportDialog={handleImportDialog}
          onDedupe={handleDedupe}
          filteredCount={clips.length}
          stats={stats}
          isDarkMode={isDarkMode}
          onThemeChange={setIsDarkMode}
        />
      )}
    </div>
  );
}

export default App;
