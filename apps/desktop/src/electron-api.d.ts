export {};

declare global {
  interface Window {
    clipbook?: {
      // Auto-start
      getAutoStart: () => Promise<boolean>;
      setAutoStart: (enabled: boolean) => Promise<boolean>;

      // Always on top
      setAlwaysOnTop: (enabled: boolean) => Promise<boolean>;

      // Hide-on-blur
      getHideOnBlur: () => Promise<boolean>;
      setHideOnBlur: (enabled: boolean) => Promise<boolean>;
      onHideOnBlurChange: (cb: (enabled: boolean) => void) => () => void;

      // Auto clipboard
      getAutoClipboard: () => Promise<boolean>;
      setAutoClipboard: (enabled: boolean) => Promise<boolean>;
      onClipboardChange: (cb: (text: string) => void) => () => void;
      onAutoClipboardChange: (cb: (enabled: boolean) => void) => () => void;
      writeClipboard: (text: string) => Promise<boolean>;

      // Fullscreen
      enterFullScreen: () => Promise<void>;
      exitFullScreen: () => Promise<void>;
      toggleFullScreen: () => Promise<void>;
      getFullScreen: () => Promise<boolean>;
      onFullScreenChange: (cb: (isFs: boolean) => void) => () => void;

      // File dialogs
      saveFile: (options: {
        title?: string;
        defaultPath?: string;
        content?: string;
        filters?: { name: string; extensions: string[] }[];
      }) => Promise<{ canceled: boolean; filePath?: string; error?: string }>;

      openFile: (options?: {
        title?: string;
        filters?: { name: string; extensions: string[] }[];
      }) => Promise<{ canceled: boolean; filePath?: string; content?: string; error?: string }>;

      // Shell / notifications
      openExternal: (url: string) => Promise<boolean>;
      notify: (opts: { title?: string; body?: string }) => Promise<boolean>;

      // Quit
      quit: () => Promise<void>;
    };
  }
}
