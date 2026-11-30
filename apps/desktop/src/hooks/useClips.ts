import { useState, useEffect, useCallback } from 'react';
import type { Clip, ClipCategory } from '../types/clip';
import {
  type ExportFormat,
  parseImportPayload,
  saveExport,
  serializeClips,
  downloadText,
  getExportMeta,
  defaultExportFilename,
} from '../utils/export';

const STORAGE_KEY = 'clipbook_clips';

export type SortMode = 'recent' | 'oldest' | 'mostCopied' | 'alphabetical';
export type FilterMode = 'all' | 'pinned' | 'favorite' | ClipCategory;
export type { ExportFormat };

function detectType(content: string): Clip['type'] {
  if (/^https?:\/\//i.test(content)) return 'link';
  if (/^[\w.-]+@[\w.-]+\.\w+$/.test(content)) return 'email';
  if (/^[{[]/m.test(content.trim())) return 'code';
  if (/^(function|const|let|var|import|export|class|def |fn |public |private )\s/m.test(content)) return 'code';
  if (/```/.test(content) || /;\s*$/m.test(content) && /[{}=]/.test(content)) return 'code';
  if (content.length > 200) return 'text';
  return 'snippet';
}

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

function normalizeClip(raw: Partial<Clip> & { content?: string }): Clip | null {
  if (raw.content === undefined && !raw.imageUrl) return null;
  const content = raw.content ?? '';
  return {
    id: raw.id && typeof raw.id === 'string' ? raw.id : generateId(),
    title: typeof raw.title === 'string' ? raw.title : '',
    content,
    type: raw.type && ['link', 'email', 'code', 'text', 'snippet', 'image'].includes(raw.type)
      ? raw.type
      : (raw.imageUrl ? 'image' : detectType(content)),
    category: (raw.category && ['general', 'work', 'code', 'personal', 'ideas', 'links'].includes(raw.category)
      ? raw.category
      : 'general') as ClipCategory,
    imageUrl: typeof raw.imageUrl === 'string' ? raw.imageUrl : undefined,
    pinned: Boolean(raw.pinned),
    favorite: Boolean(raw.favorite),
    copyCount: typeof raw.copyCount === 'number' ? raw.copyCount : 0,
    createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  };
}

export interface AddClipData {
  title?: string;
  content: string;
  category?: ClipCategory;
  imageUrl?: string;
}

export interface EditClipData {
  title?: string;
  content?: string;
  category?: ClipCategory;
  imageUrl?: string;
}

export function useClips() {
  const [clips, setClips] = useState<Clip[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (!stored) return [];
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) return [];
      return parsed.map((c) => normalizeClip(c)).filter(Boolean) as Clip[];
    } catch {
      return [];
    }
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [sortMode, setSortMode] = useState<SortMode>('recent');
  const [filterMode, setFilterMode] = useState<FilterMode>('all');

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clips));
  }, [clips]);

  const addClip = useCallback((data: AddClipData, opts?: { skipDuplicate?: boolean }): string | null => {
    const content = data.content?.trim() ?? '';
    const imageUrl = data.imageUrl;

    if (!content && !imageUrl) return null;

    // Skip exact content duplicates when auto-capturing
    if (opts?.skipDuplicate && content) {
      let addedId: string | null = null;
      setClips((prev) => {
        if (prev.some((c) => c.content === content)) {
          return prev;
        }
        const type = imageUrl ? 'image' : detectType(content);
        const clip: Clip = {
          id: generateId(),
          title: data.title || '',
          content,
          type,
          category: data.category || 'general',
          imageUrl,
          pinned: false,
          favorite: false,
          copyCount: 0,
          createdAt: new Date().toISOString(),
        };
        addedId = clip.id;
        return [clip, ...prev];
      });
      return addedId;
    }

    const type = imageUrl ? 'image' : detectType(content);
    const clip: Clip = {
      id: generateId(),
      title: data.title || '',
      content,
      type,
      category: data.category || 'general',
      imageUrl,
      pinned: false,
      favorite: false,
      copyCount: 0,
      createdAt: new Date().toISOString(),
    };
    setClips((prev) => [clip, ...prev]);
    return clip.id;
  }, []);

  const editClip = useCallback((id: string, data: EditClipData) => {
    setClips((prev) => prev.map((c) => {
      if (c.id !== id) return c;
      const updated = { ...c };
      if (data.title !== undefined) updated.title = data.title;
      if (data.content !== undefined) {
        updated.content = data.content;
        updated.type = data.imageUrl ? 'image' : detectType(data.content);
      }
      if (data.category !== undefined) updated.category = data.category;
      if (data.imageUrl !== undefined) {
        updated.imageUrl = data.imageUrl;
        if (data.imageUrl) updated.type = 'image';
      }
      return updated;
    }));
  }, []);

  const togglePin = useCallback((id: string) => {
    setClips((prev) => prev.map((c) =>
      c.id === id ? { ...c, pinned: !c.pinned } : c
    ));
  }, []);

  const toggleFavorite = useCallback((id: string) => {
    setClips((prev) => prev.map((c) =>
      c.id === id ? { ...c, favorite: !c.favorite } : c
    ));
  }, []);

  const incrementCopyCount = useCallback((id: string) => {
    setClips((prev) => prev.map((c) =>
      c.id === id ? { ...c, copyCount: (c.copyCount || 0) + 1 } : c
    ));
  }, []);

  const duplicateClip = useCallback((id: string) => {
    setClips((prev) => {
      const original = prev.find((c) => c.id === id);
      if (!original) return prev;
      const dup: Clip = {
        ...original,
        id: generateId(),
        title: original.title ? original.title + ' (copy)' : '',
        pinned: false,
        favorite: false,
        copyCount: 0,
        createdAt: new Date().toISOString(),
      };
      return [dup, ...prev];
    });
  }, []);

  const deleteClip = useCallback((id: string) => {
    setClips((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setClips([]);
  }, []);

  /** Remove exact content duplicates, keeping the oldest variant and merging flags. */
  const dedupeClips = useCallback((): number => {
    let removed = 0;
    setClips((prev) => {
      const seen = new Map<string, Clip>();
      const result: Clip[] = [];
      const ordered = [...prev].sort(
        (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
      );
      for (const clip of ordered) {
        const key = clip.imageUrl
          ? `img:${clip.imageUrl.slice(0, 64)}`
          : `txt:${clip.content}`;
        const existing = seen.get(key);
        if (!existing) {
          const kept = { ...clip };
          seen.set(key, kept);
          result.push(kept);
        } else {
          removed += 1;
          existing.pinned = existing.pinned || clip.pinned;
          existing.favorite = existing.favorite || clip.favorite;
          existing.copyCount = (existing.copyCount || 0) + (clip.copyCount || 0);
          if (!existing.title && clip.title) existing.title = clip.title;
        }
      }
      return result.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
    });
    return removed;
  }, []);

  const exportClips = useCallback(async (
    format: ExportFormat = 'json',
    subset?: Clip[],
  ): Promise<'saved' | 'cancelled' | 'downloaded'> => {
    const data = subset ?? clips;
    return saveExport(data, format);
  }, [clips]);

  const exportSingleClip = useCallback(async (
    clip: Clip,
    format: ExportFormat = 'json',
  ): Promise<'saved' | 'cancelled' | 'downloaded'> => {
    const slug = (clip.title || clip.type).replace(/[^\w\-]+/g, '-').slice(0, 40).toLowerCase() || 'clip';
    return saveExport([clip], format, `clipbook-${slug}`);
  }, []);

  /** Quick browser download of current filtered view without dialog. */
  const quickDownload = useCallback((format: ExportFormat, subset: Clip[]) => {
    const content = serializeClips(subset, format);
    const meta = getExportMeta(format);
    downloadText(content, defaultExportFilename(format), meta.mime);
  }, []);

  const importClips = useCallback(async (
    source: File | string,
    mode: 'merge' | 'replace' = 'merge',
  ): Promise<number> => {
    const raw = typeof source === 'string'
      ? source
      : await source.text();

    const imported = parseImportPayload(raw);
    const normalized = imported
      .map((item) => normalizeClip(item as Partial<Clip>))
      .filter(Boolean) as Clip[];

    if (normalized.length === 0) throw new Error('No valid clips found');

    setClips((prev) => {
      if (mode === 'replace') {
        return normalized;
      }
      const existingIds = new Set(prev.map((c) => c.id));
      const existingContent = new Set(prev.map((c) => c.content).filter(Boolean));
      const newClips = normalized.map((c) => ({
        ...c,
        id: existingIds.has(c.id) ? generateId() : c.id,
      })).filter((c) => !c.content || !existingContent.has(c.content));
      return [...newClips, ...prev];
    });

    return normalized.length;
  }, []);

  const importFromDialog = useCallback(async (
    mode: 'merge' | 'replace' = 'merge',
  ): Promise<number | null> => {
    if (!window.clipbook?.openFile) return null;
    const result = await window.clipbook.openFile({
      filters: [
        { name: 'JSON', extensions: ['json'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (result.canceled || !result.content) return null;
    return importClips(result.content, mode);
  }, [importClips]);

  // Apply filter
  let filtered = clips;
  if (filterMode === 'pinned') filtered = clips.filter((c) => c.pinned);
  else if (filterMode === 'favorite') filtered = clips.filter((c) => c.favorite);
  else if (filterMode !== 'all') filtered = clips.filter((c) => c.category === filterMode);

  // Apply sort
  const sorted = [...filtered].sort((a, b) => {
    if (a.pinned && !b.pinned) return -1;
    if (!a.pinned && b.pinned) return 1;
    switch (sortMode) {
      case 'oldest':
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      case 'mostCopied':
        return (b.copyCount || 0) - (a.copyCount || 0);
      case 'alphabetical':
        return (a.title || a.content).localeCompare(b.title || b.content);
      case 'recent':
      default:
        if (a.favorite && !b.favorite) return -1;
        if (!a.favorite && b.favorite) return 1;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    }
  });

  // Apply search
  const q = searchQuery.trim().toLowerCase();
  const filteredClips = q
    ? sorted.filter((c) =>
        c.title.toLowerCase().includes(q) ||
        c.content.toLowerCase().includes(q) ||
        c.category.toLowerCase().includes(q) ||
        c.type.toLowerCase().includes(q)
      )
    : sorted;

  const stats = {
    total: clips.length,
    pinned: clips.filter((c) => c.pinned).length,
    favorites: clips.filter((c) => c.favorite).length,
    totalCopies: clips.reduce((sum, c) => sum + (c.copyCount || 0), 0),
  };

  return {
    clips: filteredClips,
    allClips: clips,
    totalCount: clips.length,
    stats,
    searchQuery,
    setSearchQuery,
    sortMode,
    setSortMode,
    filterMode,
    setFilterMode,
    addClip,
    editClip,
    togglePin,
    toggleFavorite,
    incrementCopyCount,
    duplicateClip,
    deleteClip,
    clearAll,
    dedupeClips,
    exportClips,
    exportSingleClip,
    quickDownload,
    importClips,
    importFromDialog,
  };
}
