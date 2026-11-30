import { ClipCard } from './ClipCard';
import type { Clip } from '../types/clip';
import type { EditClipData } from '../hooks/useClips';
import type { ExportFormat } from '../utils/export';
import './ClipGrid.css';

interface ClipGridProps {
  clips: Clip[];
  onCopy: (content: string, clipId?: string) => void;
  onDelete: (id: string) => void;
  onPin: (id: string) => void;
  onFavorite: (id: string) => void;
  onDuplicate: (id: string) => void;
  onEdit: (id: string, data: EditClipData) => void;
  onExport?: (clip: Clip, format?: ExportFormat) => void;
}

export function ClipGrid({ clips, onCopy, onDelete, onPin, onFavorite, onDuplicate, onEdit, onExport }: ClipGridProps) {
  if (clips.length === 0) return null;

  return (
    <div className="clip-grid">
      {clips.map((clip) => (
        <div
          key={clip.id}
          className="clip-grid__cell"
        >
          <ClipCard
            clip={clip}
            onCopy={onCopy}
            onDelete={onDelete}
            onPin={onPin}
            onFavorite={onFavorite}
            onDuplicate={onDuplicate}
            onEdit={onEdit}
            onExport={onExport}
          />
        </div>
      ))}
    </div>
  );
}
