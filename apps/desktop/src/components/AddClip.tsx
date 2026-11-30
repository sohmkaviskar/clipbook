import { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { ClipCategory } from '../types/clip';
import type { AddClipData } from '../hooks/useClips';
import './AddClip.css';

interface AddClipProps {
  onAdd: (data: AddClipData) => void;
}

const CATEGORIES: ClipCategory[] = ['general', 'work', 'code', 'personal', 'ideas', 'links'];

export function AddClip({ onAdd }: AddClipProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState<ClipCategory>('general');
  const [imageUrl, setImageUrl] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleOpen = () => {
    setIsOpen(true);
    setTimeout(() => textareaRef.current?.focus(), 50);
  };

  const handleClose = () => {
    setIsOpen(false);
    setTitle('');
    setContent('');
    setCategory('general');
    setImageUrl('');
  };

  const handleSubmit = () => {
    if (content.trim() || imageUrl) {
      onAdd({ title: title.trim(), content: content.trim(), category, imageUrl: imageUrl || undefined });
      handleClose();
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      handleClose();
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const modal = isOpen
    ? createPortal(
        <div className="add-clip-modal" onClick={handleClose}>
          <div className="add-clip-panel" onClick={(e) => e.stopPropagation()}>
            <input
              className="add-clip-title"
              type="text"
              placeholder="Title (optional)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <textarea
              ref={textareaRef}
              className="add-clip-textarea"
              placeholder="Paste or type your clip here..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={5}
            />
            <div className="add-clip-row">
              <select
                className="add-clip-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ClipCategory)}
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
              <button
                className="add-clip-image-btn"
                onClick={() => fileInputRef.current?.click()}
                type="button"
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <rect x="1.5" y="2.5" width="13" height="11" rx="2" stroke="currentColor" strokeWidth="1.3"/>
                  <circle cx="5" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.2"/>
                  <path d="M1.5 11L5 8L8 10.5L11 7.5L14.5 11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                {imageUrl ? 'Change image' : 'Add image'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={handleImageUpload}
              />
            </div>
            {imageUrl && (
              <div className="add-clip-preview">
                <img src={imageUrl} alt="Preview" className="add-clip-preview-img" />
                <button className="add-clip-preview-remove" onClick={() => setImageUrl('')}>Remove</button>
              </div>
            )}
            <div className="add-clip-actions">
              <span className="add-clip-hint">Ctrl+Enter to save</span>
              <div className="add-clip-buttons">
                <button className="add-clip-cancel" onClick={handleClose}>Cancel</button>
                <button
                  className="add-clip-save"
                  onClick={handleSubmit}
                  disabled={!content.trim() && !imageUrl}
                >
                  Save Clip
                </button>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <>
      <button className="add-clip-btn" onClick={handleOpen} title="Add a new clip">
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 4V16M4 10H16" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      </button>
      {modal}
    </>
  );
}
