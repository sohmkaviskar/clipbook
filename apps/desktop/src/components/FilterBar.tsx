import type { SortMode, FilterMode } from '../hooks/useClips';
import './FilterBar.css';

interface FilterBarProps {
  sortMode: SortMode;
  setSortMode: (mode: SortMode) => void;
  filterMode: FilterMode;
  setFilterMode: (mode: FilterMode) => void;
}

const FILTERS: { value: FilterMode; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pinned', label: 'Pinned' },
  { value: 'favorite', label: 'Favorites' },
  { value: 'work', label: 'Work' },
  { value: 'code', label: 'Code' },
  { value: 'personal', label: 'Personal' },
  { value: 'links', label: 'Links' },
];

export function FilterBar({ sortMode, setSortMode, filterMode, setFilterMode }: FilterBarProps) {
  return (
    <div className="filter-bar">
      <div className="filter-bar__chips">
        {FILTERS.map((f) => (
          <button
            key={f.value}
            className={`filter-chip ${filterMode === f.value ? 'filter-chip--active' : ''}`}
            onClick={() => setFilterMode(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>
      <select
        className="filter-bar__sort"
        value={sortMode}
        onChange={(e) => setSortMode(e.target.value as SortMode)}
      >
        <option value="recent">Most recent</option>
        <option value="oldest">Oldest first</option>
        <option value="mostCopied">Most copied</option>
        <option value="alphabetical">A → Z</option>
      </select>
    </div>
  );
}
