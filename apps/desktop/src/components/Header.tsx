import clipbookLogo from '../assets/Clipbook.svg';
import avatarSrc from '../assets/avatar.png';
import { AddClip } from './AddClip';
import type { AddClipData } from '../hooks/useClips';
import './Header.css';

interface HeaderProps {
  onAdd: (data: AddClipData) => void;
  clipCount: number;
  isDarkMode: boolean;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
}

export function Header({ onAdd, clipCount, isDarkMode, onToggleTheme, onOpenSettings }: HeaderProps) {
  return (
    <header className="header">
      <div className="header__left">
        <img className="header__logo" src={clipbookLogo} alt="Clipbook" />
        {clipCount > 0 && (
          <span className="header__count">{clipCount}</span>
        )}
      </div>
      <div className="header__right">
        <button
          type="button"
          className={`header__theme-toggle ${isDarkMode ? 'header__theme-toggle--dark' : ''}`}
          onClick={onToggleTheme}
          title={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
          aria-pressed={isDarkMode}
        >
          {isDarkMode ? (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <circle cx="9" cy="9" r="3.5" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M9 2V4M9 14V16M2 9H4M14 9H16M4.2 4.2L5.6 5.6M12.4 12.4L13.8 13.8M4.2 13.8L5.6 12.4M12.4 5.6L13.8 4.2"
                stroke="currentColor"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
          ) : (
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <path
                d="M15.2 11.1A6.4 6.4 0 0 1 6.9 2.8 6.5 6.5 0 1 0 15.2 11.1Z"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinejoin="round"
              />
            </svg>
          )}
        </button>
        <AddClip onAdd={onAdd} />
        <button
          type="button"
          className="header__user-btn"
          onClick={onOpenSettings}
          title="Settings"
          aria-label="Open settings"
        >
          <img className="header__user-group" src={avatarSrc} alt="" />
        </button>
      </div>
    </header>
  );
}
