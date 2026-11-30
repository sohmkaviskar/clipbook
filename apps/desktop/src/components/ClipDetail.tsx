import { useState } from 'react';
import { createPortal } from 'react-dom';
import type { Clip } from '../types/clip';
import type { ExportFormat } from '../utils/export';
import copyIconSrc from '../assets/CopyIcon.svg';
import './ClipDetail.css';

interface ClipDetailProps {
  clip: Clip;
  onCopy: (content: string, clipId?: string) => void;
  onExport?: (clip: Clip, format?: ExportFormat) => void;
  onClose: () => void;
}

function timeAgo(dateStr: string): string {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  if (seconds < 3600) return Math.floor(seconds / 60) + 'm ago';
  if (seconds < 86400) return Math.floor(seconds / 3600) + 'h ago';
  return Math.floor(seconds / 86400) + 'd ago';
}

function isOpenableLink(content: string): boolean {
  return /^https?:\/\//i.test(content.trim());
}

function isEmail(content: string): boolean {
  return /^[\w.-]+@[\w.-]+\.\w+$/.test(content.trim());
}

export function ClipDetail({ clip, onCopy, onExport, onClose }: ClipDetailProps) {
  const [copied, setCopied] = useState(false);
  const [exportMenu, setExportMenu] = useState(false);

  const handleCopy = () => {
    if (!clip.content) return;
    onCopy(clip.content, clip.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const handleOpen = async () => {
    const raw = clip.content.trim();
    let url = '';
    if (isOpenableLink(raw)) url = raw;
    else if (isEmail(raw) || clip.type === 'email') url = `mailto:${raw}`;
    else return;

    if (window.clipbook?.openExternal) {
      await window.clipbook.openExternal(url);
    } else {
      window.open(url, '_blank', 'noopener,noreferrer');
    }
  };

  const canOpen = isOpenableLink(clip.content) || isEmail(clip.content) || clip.type === 'link' || clip.type === 'email';

  const handleExport = (format: ExportFormat) => {
    onExport?.(clip, format);
    setExportMenu(false);
  };

  return createPortal(
    <div className="clip-detail-overlay" onClick={onClose}>
      <div className="clip-detail" onClick={(e) => e.stopPropagation()}>
        <div className="clip-detail__inner">
          <div className="clip-detail__header">
            <h2 className="clip-detail__title">
              {clip.title || clip.type.charAt(0).toUpperCase() + clip.type.slice(1)}
            </h2>
            <div className="clip-detail__header-actions">
              {canOpen && (
                <button
                  className="clip-detail__action-btn"
                  onClick={() => void handleOpen()}
                  title={clip.type === 'email' || isEmail(clip.content) ? 'Open email' : 'Open link'}
                >
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <path d="M7 4H4.5C3.67 4 3 4.67 3 5.5V13.5C3 14.33 3.67 15 4.5 15H12.5C13.33 15 14 14.33 14 13.5V11" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                    <path d="M10 3H15V8M15 3L8 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </button>
              )}
              {onExport && (
                <div className="clip-detail__export-wrap">
                  <button
                    className="clip-detail__action-btn"
                    onClick={() => setExportMenu((v) => !v)}
                    title="Export this clip"
                  >
                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                      <path d="M9 11V2M9 11L6 8M9 11L12 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                      <path d="M3 12V14C3 15 4 16 5 16H13C14 16 15 15 15 14V12" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                    </svg>
                  </button>
                  {exportMenu && (
                    <div className="clip-detail__export-menu">
                      {(['json', 'markdown', 'txt', 'csv'] as ExportFormat[]).map((f) => (
                        <button key={f} onClick={() => handleExport(f)}>
                          {f.toUpperCase()}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <button
                className={`clip-detail__copy-btn ${copied ? 'clip-detail__copy-btn--copied' : ''}`}
                onClick={handleCopy}
                title="Copy to clipboard"
              >
                {copied ? (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                    <path d="M5 13L9 17L19 7" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                ) : (
                  <img src={copyIconSrc} alt="Copy" className="clip-detail__copy-icon" />
                )}
              </button>
            </div>
          </div>
          <div className="clip-detail__body">
            {clip.imageUrl && (
              <img src={clip.imageUrl} alt={clip.title || 'Image'} className="clip-detail__image" />
            )}
            {clip.content && (
              <pre className="clip-detail__content">{clip.content}</pre>
            )}
          </div>
          <div className="clip-detail__footer">
            <span className="clip-detail__tag">{clip.type}</span>
            <span className="clip-detail__tag clip-detail__tag--category">{clip.category}</span>
            {(clip.copyCount || 0) > 0 && (
              <span className="clip-detail__tag">copied {clip.copyCount}×</span>
            )}
            <span className="clip-detail__time">{timeAgo(clip.createdAt)}</span>
          </div>
        </div>
        {copied && <div className="clip-detail__copied-flash" />}
      </div>
    </div>,
    document.body
  );
}
