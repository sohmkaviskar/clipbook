import './EmptyState.css';

interface EmptyStateProps {
  onAddSamples: () => void;
}

export function EmptyState({ onAddSamples }: EmptyStateProps) {
  return (
    <div className="empty-state">
      <p className="empty-state__text">
        No clips yet. Tap + to add one manually.
      </p>
      <button className="empty-state__btn" onClick={onAddSamples}>
        Add sample clips
      </button>
    </div>
  );
}
