import { useState } from 'react';
import './ClipCard.css';
import type { Clip } from '../types/clip';
import type { EditClipData } from '../hooks/useClips';
import type { ExportFormat } from '../utils/export';
import { EditClipModal } from './EditClipModal';
import { ClipDetail } from './ClipDetail';
import copyIconSrc from '../assets/CopyIcon.svg';

interface ClipCardProps {
  clip: Clip;
  onCopy: (content: string, clipId?: string) => void;
  onDelete: (id: string) => void;
  onPin: (id: string) => void;
  onFavorite: (id: string) => void;
  onDuplicate: (id: string) => void;
  onEdit: (id: string, data: EditClipData) => void;
  onExport?: (clip: Clip, format?: ExportFormat) => void;
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
  if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
  return Math.floor(seconds / 86400) + 'd ago';
}

function TypeIcon({ type }: { type: Clip['type'] }) {
  switch (type) {
    case 'link':
      return (<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M5 7L7 5M4.5 8.5L3.15 9.85C2.56 10.44 1.6 10.44 1.01 9.85C0.42 9.26 0.42 8.3 1.01 7.71L2.5 6.22M7.5 3.5L8.85 2.15C9.44 1.56 10.4 1.56 10.99 2.15C11.58 2.74 11.58 3.7 10.99 4.29L9.5 5.78" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>);
    case 'email':
      return (<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><rect x="1" y="2.5" width="10" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.2"/><path d="M1.5 3.5L6 6.5L10.5 3.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>);
    case 'code':
      return (<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4 3L1.5 6L4 9M8 3L10.5 6L8 9" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>);
    case 'image':
      return (<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><rect x="1" y="2" width="10" height="8" rx="1.5" stroke="currentColor" strokeWidth="1.1"/><circle cx="4" cy="5" r="1" stroke="currentColor" strokeWidth="1"/><path d="M1 9L4 6.5L6.5 8.5L9 6L11 8" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/></svg>);
    case 'text':
      return (<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 3H10M2 6H8M2 9H6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/></svg>);
    default:
      return (<svg width="12" height="12" viewBox="0 0 12 12" fill="none"><rect x="2" y="1.5" width="7" height="9" rx="1" stroke="currentColor" strokeWidth="1.2"/><path d="M4 4H7M4 6H7M4 8H6" stroke="currentColor" strokeWidth="1" strokeLinecap="round"/></svg>);
  }
}

export function ClipCard({ clip, onCopy, onDelete, onPin, onFavorite, onDuplicate, onEdit, onExport }: ClipCardProps) {
  const [copied, setCopied] = useState(false);
  const [editing, setEditing] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);

  const handleCopy = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (clip.type === 'image' && !clip.content) return;
    onCopy(clip.content, clip.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1200);
  };

  const handleCardClick = () => {
    setDetailOpen(true);
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    handleCopy();
  };

  const preview = clip.content.length > 200
    ? clip.content.slice(0, 200) + '…'
    : clip.content;

  const charCount = clip.content.length;

  return (
    <>
      <div
        className={`clip-card ${copied ? 'clip-card--copied' : ''} ${clip.pinned ? 'clip-card--pinned' : ''} ${clip.favorite ? 'clip-card--favorite' : ''}`}
        onClick={handleCardClick}
        onDoubleClick={handleDoubleClick}
        title="Click to expand · Double-click to copy"
      >
        {clip.pinned && <div className="clip-card__pin-badge">Pinned</div>}
        {clip.favorite && !clip.pinned && <div className="clip-card__fav-badge">★</div>}
        {copied && (
          <div className="clip-card__copied-badge">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 7.5L5.5 10L11 4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Copied
          </div>
        )}
        {clip.title && <div className="clip-card__title">{clip.title}</div>}
        {clip.imageUrl && (
          <img src={clip.imageUrl} alt={clip.title || 'Clip image'} className="clip-card__image" />
        )}
        {clip.content && <pre className="clip-card__content">{preview}</pre>}
        <div className="clip-card__meta">
          <span className="clip-card__type">
            <TypeIcon type={clip.type} />
            {clip.type}
          </span>
          <span className="clip-card__category">{clip.category}</span>
          <span className="clip-card__charcount">{charCount > 999 ? Math.round(charCount / 1000) + 'k' : charCount} chars</span>
          <span className="clip-card__time">{timeAgo(clip.createdAt)}</span>
          <div className="clip-card__actions">
            <button
              className="clip-card__action-btn clip-card__action-btn--copy"
              onClick={(e) => { e.stopPropagation(); handleCopy(); }}
              aria-label="Copy"
              title={`Copy (copied ${clip.copyCount || 0}x)`}
            >
              <img src={copyIconSrc} alt="Copy" className="clip-card__copy-icon" />
            </button>
            <button
              className="clip-card__action-btn"
              onClick={(e) => { e.stopPropagation(); onFavorite(clip.id); }}
              aria-label="Favorite"
              title="Favorite"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill={clip.favorite ? 'currentColor' : 'none'}>
                <path d="M7 2.5C5.5 1 2.5 1 2 4C1.5 7 7 11.5 7 11.5C7 11.5 12.5 7 12 4C11.5 1 8.5 1 7 2.5Z" stroke="currentColor" strokeWidth="1.2"/>
              </svg>
            </button>
            <button
              className="clip-card__action-btn"
              onClick={(e) => { e.stopPropagation(); onPin(clip.id); }}
              aria-label={clip.pinned ? 'Unpin' : 'Pin'}
              title={clip.pinned ? 'Unpin' : 'Pin'}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill={clip.pinned ? 'currentColor' : 'none'}>
                <path d="M7 1L8.5 4.5L12.5 5L9.75 7.5L10.5 11.5L7 9.5L3.5 11.5L4.25 7.5L1.5 5L5.5 4.5L7 1Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
              </svg>
            </button>
            <button
              className="clip-card__action-btn"
              onClick={(e) => { e.stopPropagation(); onDuplicate(clip.id); }}
              aria-label="Duplicate"
              title="Duplicate"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="4" y="1.5" width="8.5" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.1"/>
                <rect x="1.5" y="3.5" width="8.5" height="9.5" rx="1.5" stroke="currentColor" strokeWidth="1.1"/>
              </svg>
            </button>
            <button
              className="clip-card__action-btn"
              onClick={(e) => { e.stopPropagation(); setEditing(true); }}
              aria-label="Edit"
              title="Edit"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 12H4L11 5L9 3L2 10V12Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round"/>
                <path d="M8 4L10 6" stroke="currentColor" strokeWidth="1.2"/>
              </svg>
            </button>
            <button
              className="clip-card__action-btn clip-card__action-btn--delete"
              onClick={(e) => { e.stopPropagation(); onDelete(clip.id); }}
              aria-label="Delete"
              title="Delete"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3 4H11M5 4V3C5 2.45 5.45 2 6 2H8C8.55 2 9 2.45 9 3V4M5.5 6.5V10.5M8.5 6.5V10.5M3.5 4L4.1 11.5C4.13 11.78 4.37 12 4.65 12H9.35C9.63 12 9.87 11.78 9.9 11.5L10.5 4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </div>
        </div>
      </div>
      {editing && (
        <EditClipModal
          clip={clip}
          onSave={(data) => { onEdit(clip.id, data); setEditing(false); }}
          onClose={() => setEditing(false)}
        />
      )}
      {detailOpen && (
        <ClipDetail
          clip={clip}
          onCopy={onCopy}
          onExport={onExport}
          onClose={() => setDetailOpen(false)}
        />
      )}
    </>
  );
}
