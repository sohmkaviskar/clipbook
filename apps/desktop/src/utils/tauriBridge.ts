type TauriGlobal = {
  core?: {
    invoke: <T = unknown>(cmd: string, args?: Record<string, unknown>) => Promise<T>;
  };
  event?: {
    listen: <T = unknown>(
      event: string,
      handler: (event: { payload: T }) => void,
    ) => Promise<() => void>;
  };
};

function subscribeEvent<T>(
  listen: NonNullable<TauriGlobal['event']>['listen'],
  eventName: string,
  cb: (payload: T) => void,
): () => void {
  let unlisten: (() => void) | undefined;
  let disposed = false;

  void listen<T>(eventName, (event) => {
    cb(event.payload);
  }).then((fn) => {
    if (disposed) {
      fn();
    } else {
      unlisten = fn;
    }
  });

  return () => {
    disposed = true;
    unlisten?.();
  };
}

/**
 * Populates `window.clipbook` when running inside the Tauri WebView so the
 * React frontend shares the exact same native API surface as Electron.
 */
export function initClipbookBridge(): void {
  if (typeof window === 'undefined' || window.clipbook) return;

  const tauri = (window as unknown as { __TAURI__?: TauriGlobal }).__TAURI__;
  const invoke = tauri?.core?.invoke;
  const listen = tauri?.event?.listen;
  if (!invoke || !listen) return;

  window.clipbook = {
    getAutoStart: () => invoke<boolean>('get_auto_start'),
    setAutoStart: (enabled) => invoke<boolean>('set_auto_start', { enabled }),

    setAlwaysOnTop: (enabled) => invoke<boolean>('set_always_on_top', { enabled }),

    getHideOnBlur: () => invoke<boolean>('get_hide_on_blur'),
    setHideOnBlur: (enabled) => invoke<boolean>('set_hide_on_blur', { enabled }),
    onHideOnBlurChange: (cb) => subscribeEvent<boolean>(listen, 'hideOnBlur:changed', cb),

    getAutoClipboard: () => invoke<boolean>('get_auto_clipboard'),
    setAutoClipboard: (enabled) => invoke<boolean>('set_auto_clipboard', { enabled }),
    onClipboardChange: (cb) => subscribeEvent<string>(listen, 'clipboard:changed', cb),
    onAutoClipboardChange: (cb) => subscribeEvent<boolean>(listen, 'autoClipboard:changed', cb),
    writeClipboard: (text) => invoke<boolean>('write_clipboard', { text }),

    enterFullScreen: () => invoke<void>('enter_fullscreen'),
    exitFullScreen: () => invoke<void>('exit_fullscreen'),
    toggleFullScreen: () => invoke<void>('toggle_fullscreen'),
    getFullScreen: () => invoke<boolean>('get_fullscreen'),
    onFullScreenChange: (cb) => subscribeEvent<boolean>(listen, 'fullscreen:changed', cb),

    saveFile: (options) => invoke('save_file', { options }),
    openFile: (options) => invoke('open_file', { options }),

    openExternal: (url) => invoke<boolean>('open_external', { url }),
    notify: (opts) => invoke<boolean>('notify', { opts }),

    quit: () => invoke<void>('quit_app'),
  };
}
