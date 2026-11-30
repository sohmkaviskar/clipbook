import { useState, useRef } from 'react';
import { createPortal } from 'react-dom';
import type { Clip, ClipCategory } from '../types/clip';
import type { EditClipData } from '../hooks/useClips';
import './AddClip.css';

interface EditClipModalProps {
  clip: Clip;
  onSave: (data: EditClipData) => void;
  onClose: () => void;
}

const CATEGORIES: ClipCategory[] = ['general', 'work', 'code', 'personal', 'ideas', 'links'];

export function EditClipModal({ clip, onSave, onClose }: EditClipModalProps) {
  const [title, setTitle] = useState(clip.title);
  const [content, setContent] = useState(clip.content);
  const [category, setCategory] = useState<ClipCategory>(clip.category);
  const [imageUrl, setImageUrl] = useState(clip.imageUrl || '');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSubmit = () => {
    onSave({ title, content, category, imageUrl: imageUrl || undefined });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      handleSubmit();
    }
    if (e.key === 'Escape') {
      onClose();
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

  return createPortal(
    <div className="add-clip-modal" onClick={onClose}>
      <div className="add-clip-panel" onClick={(e) => e.stopPropagation()}>
        <div className="add-clip-modal-title">Edit Clip</div>
        <input
          className="add-clip-title"
          type="text"
          placeholder="Title (optional)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
        />
        <textarea
          className="add-clip-textarea"
          placeholder="Clip content..."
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
            <button className="add-clip-cancel" onClick={onClose}>Cancel</button>
            <button className="add-clip-save" onClick={handleSubmit}>Save Changes</button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
