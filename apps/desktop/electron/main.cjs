const { app, BrowserWindow, globalShortcut, Tray, Menu, nativeImage, ipcMain, clipboard, dialog, shell, Notification } = require('electron');
const path = require('path');
const fs = require('fs');

// Lean Chromium flags (lower idle memory / GPU overhead)
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion,TranslateUI');
app.commandLine.appendSwitch('js-flags', '--max-old-space-size=192 --expose-gc');
app.commandLine.appendSwitch('disable-backgrounding-occluded-windows');

let mainWindow = null;
let tray = null;
let isQuitting = false;
let isFullScreen = false;
let hideOnBlur = false;
let blurTimer = null;
let clipboardWatcher = null;
let lastClipboardText = '';
let autoClipboardEnabled = false; // manual clips only
let windowVisible = false;

const isDev = !app.isPackaged;
const CLIPBOARD_MS_VISIBLE = 1200;
const CLIPBOARD_MS_HIDDEN = 4000;

const ICON_PATH = isDev
  ? path.join(__dirname, '..', 'public', 'icon.png')
  : path.join(process.resourcesPath, 'icon.png');

const TRAY_ICON_PATH = isDev
  ? path.join(__dirname, '..', 'public', 'icon-32.png')
  : path.join(process.resourcesPath, 'icon-32.png');

const PRELOAD_PATH = path.join(__dirname, 'preload.cjs');

function shouldStartHidden() {
  const args = process.argv.slice(1);
  if (args.some((a) => a === '--hidden' || a === '--startup' || a === '--hide')) return true;
  try {
    const login = app.getLoginItemSettings();
    if (login.wasOpenedAtLogin || login.wasOpenedAsHidden) return true;
  } catch { /* ignore */ }
  return false;
}

function setLoginOpenAtLogin(enabled) {
  const opts = {
    openAtLogin: !!enabled,
    openAsHidden: true,
    path: process.execPath,
    args: ['--hidden', '--startup'],
  };
  // Packaged apps on Windows: path is the exe; args still needed for background start
  if (app.isPackaged) {
    opts.args = ['--hidden', '--startup'];
  }
  app.setLoginItemSettings(opts);
  return app.getLoginItemSettings().openAtLogin;
}

// ------------------------------------------------------------------
// Single instance lock
// ------------------------------------------------------------------
const gotLock = app.requestSingleInstanceLock();
if (!gotLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    showMainWindow();
  });
}

// ------------------------------------------------------------------
// Visibility / memory mode
// ------------------------------------------------------------------
function enterBackgroundMode() {
  windowVisible = false;
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    mainWindow.webContents.setBackgroundThrottling(true);
    mainWindow.webContents.setFrameRate(1);
  } catch { /* ignore */ }
  restartClipboardWatcher(CLIPBOARD_MS_HIDDEN);
}

function enterForegroundMode() {
  windowVisible = true;
  if (!mainWindow || mainWindow.isDestroyed()) return;
  try {
    mainWindow.webContents.setBackgroundThrottling(false);
    mainWindow.webContents.setFrameRate(60);
  } catch { /* ignore */ }
  restartClipboardWatcher(CLIPBOARD_MS_VISIBLE);
}

function showMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMinimized()) mainWindow.restore();
  mainWindow.show();
  mainWindow.focus();
  enterForegroundMode();
}

function hideMainWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  mainWindow.hide();
  enterBackgroundMode();
}

// ------------------------------------------------------------------
// Window
// ------------------------------------------------------------------
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 900,
    height: 840,
    minWidth: 500,
    minHeight: 420,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    resizable: true,
    skipTaskbar: true,
    alwaysOnTop: true,
    show: false,
    hasShadow: false,
    roundedCorners: false,
    thickFrame: false,
    icon: ICON_PATH,
    fullscreenable: false,
    webPreferences: {
      preload: PRELOAD_PATH,
      nodeIntegration: false,
      contextIsolation: true,
      backgroundThrottling: true,
      spellcheck: false,
      devTools: isDev,
      v8CacheOptions: 'code',
    },
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('close', (e) => {
    if (isQuitting) return;
    e.preventDefault();
    hideMainWindow();
  });

  mainWindow.on('show', () => enterForegroundMode());
  mainWindow.on('hide', () => enterBackgroundMode());

  mainWindow.on('maximize', () => {
    isFullScreen = true;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('fullscreen:changed', true);
    }
  });

  mainWindow.on('unmaximize', () => {
    isFullScreen = false;
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('fullscreen:changed', false);
    }
  });

  mainWindow.on('blur', () => {
    if (!hideOnBlur) return;
    if (!mainWindow || mainWindow.isDestroyed()) return;
    if (mainWindow.webContents.isDevToolsFocused()) return;

    if (blurTimer) clearTimeout(blurTimer);
    blurTimer = setTimeout(() => {
      if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isFocused()) {
        hideMainWindow();
      }
    }, 150);
  });

  mainWindow.on('focus', () => {
    if (blurTimer) {
      clearTimeout(blurTimer);
      blurTimer = null;
    }
  });

  // Ready-to-show only if not starting hidden
  mainWindow.once('ready-to-show', () => {
    if (!shouldStartHidden()) {
      showMainWindow();
    } else {
      enterBackgroundMode();
    }
  });
}

function toggleWindow() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isVisible() && mainWindow.isFocused()) {
    hideMainWindow();
  } else {
    showMainWindow();
  }
}

// ------------------------------------------------------------------
// Maximize-as-fullscreen
// ------------------------------------------------------------------
function enterFullScreen() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (!mainWindow.isMaximized()) {
    mainWindow.setAlwaysOnTop(false);
    mainWindow.maximize();
  }
}

function exitFullScreen() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
    mainWindow.setAlwaysOnTop(true);
  }
}

function toggleFullScreen() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isMaximized()) {
    exitFullScreen();
  } else {
    enterFullScreen();
  }
}

// ------------------------------------------------------------------
// Clipboard watcher
// ------------------------------------------------------------------
function restartClipboardWatcher(intervalMs) {
  if (clipboardWatcher) {
    clearInterval(clipboardWatcher);
    clipboardWatcher = null;
  }

  try {
    lastClipboardText = clipboard.readText() || '';
  } catch {
    lastClipboardText = '';
  }

  clipboardWatcher = setInterval(() => {
    if (!autoClipboardEnabled) return;
    if (!mainWindow || mainWindow.isDestroyed()) return;

    let text = '';
    try {
      text = clipboard.readText() || '';
    } catch {
      return;
    }

    const trimmed = text.trim();
    if (!trimmed || trimmed === lastClipboardText) return;

    if (trimmed.length > 100_000) {
      lastClipboardText = trimmed;
      return;
    }

    lastClipboardText = trimmed;
    mainWindow.webContents.send('clipboard:changed', trimmed);
  }, intervalMs);
}

function startClipboardWatcher() {
  restartClipboardWatcher(windowVisible ? CLIPBOARD_MS_VISIBLE : CLIPBOARD_MS_HIDDEN);
}

function stopClipboardWatcher() {
  if (clipboardWatcher) {
    clearInterval(clipboardWatcher);
    clipboardWatcher = null;
  }
}

// ------------------------------------------------------------------
// Tray
// ------------------------------------------------------------------
function createTray() {
  let icon;
  try {
    icon = nativeImage.createFromPath(TRAY_ICON_PATH);
    if (icon.isEmpty()) {
      icon = nativeImage.createFromPath(ICON_PATH).resize({ width: 32, height: 32 });
    }
  } catch {
    icon = nativeImage.createEmpty();
  }

  tray = new Tray(icon);
  tray.setToolTip('Clipbook (Alt+D to toggle)');

  rebuildTrayMenu();
  tray.on('click', toggleWindow);
}

function rebuildTrayMenu() {
  if (!tray || tray.isDestroyed()) return;
  const contextMenu = Menu.buildFromTemplate([
    { label: 'Show / Hide  (Alt+D)', click: toggleWindow },
    { type: 'separator' },
    {
      label: 'Run at startup',
      type: 'checkbox',
      checked: app.getLoginItemSettings().openAtLogin,
      click: (item) => {
        setLoginOpenAtLogin(item.checked);
      },
    },
    {
      label: 'Hide when I switch apps',
      type: 'checkbox',
      checked: hideOnBlur,
      click: (item) => {
        hideOnBlur = item.checked;
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('hideOnBlur:changed', hideOnBlur);
        }
      },
    },
    { type: 'separator' },
    {
      label: 'Quit Clipbook',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(contextMenu);
}

// ------------------------------------------------------------------
// IPC
// ------------------------------------------------------------------
function setupIpc() {
  ipcMain.handle('autoStart:get', () => app.getLoginItemSettings().openAtLogin);

  ipcMain.handle('autoStart:set', (_e, enabled) => {
    const result = setLoginOpenAtLogin(!!enabled);
    rebuildTrayMenu();
    return result;
  });

  ipcMain.handle('alwaysOnTop:set', (_e, enabled) => {
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isMaximized()) {
      mainWindow.setAlwaysOnTop(!!enabled);
    }
    return enabled;
  });

  ipcMain.handle('hideOnBlur:get', () => hideOnBlur);
  ipcMain.handle('hideOnBlur:set', (_e, enabled) => {
    hideOnBlur = !!enabled;
    rebuildTrayMenu();
    return hideOnBlur;
  });

  ipcMain.handle('autoClipboard:get', () => autoClipboardEnabled);
  ipcMain.handle('autoClipboard:set', (_e, enabled) => {
    autoClipboardEnabled = !!enabled;
    try {
      lastClipboardText = clipboard.readText() || '';
    } catch { /* ignore */ }
    rebuildTrayMenu();
    return autoClipboardEnabled;
  });

  ipcMain.handle('fullscreen:enter', enterFullScreen);
  ipcMain.handle('fullscreen:exit', exitFullScreen);
  ipcMain.handle('fullscreen:toggle', toggleFullScreen);
  ipcMain.handle('fullscreen:get', () => isFullScreen);

  ipcMain.handle('app:quit', () => {
    isQuitting = true;
    app.quit();
  });

  ipcMain.handle('dialog:saveFile', async (_e, options = {}) => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      return { canceled: true };
    }
    const result = await dialog.showSaveDialog(mainWindow, {
      title: options.title || 'Export clips',
      defaultPath: options.defaultPath || 'clipbook-export.json',
      filters: options.filters || [
        { name: 'JSON', extensions: ['json'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (result.canceled || !result.filePath) {
      return { canceled: true };
    }
    try {
      fs.writeFileSync(result.filePath, options.content ?? '', 'utf8');
      return { canceled: false, filePath: result.filePath };
    } catch (err) {
      return { canceled: true, error: String(err) };
    }
  });

  ipcMain.handle('dialog:openFile', async (_e, options = {}) => {
    if (!mainWindow || mainWindow.isDestroyed()) {
      return { canceled: true };
    }
    const result = await dialog.showOpenDialog(mainWindow, {
      title: options.title || 'Import clips',
      properties: ['openFile'],
      filters: options.filters || [
        { name: 'JSON', extensions: ['json'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (result.canceled || !result.filePaths?.length) {
      return { canceled: true };
    }
    try {
      const filePath = result.filePaths[0];
      const content = fs.readFileSync(filePath, 'utf8');
      return { canceled: false, filePath, content };
    } catch (err) {
      return { canceled: true, error: String(err) };
    }
  });

  ipcMain.handle('shell:openExternal', async (_e, url) => {
    if (typeof url !== 'string') return false;
    if (!/^https?:\/\//i.test(url) && !/^mailto:/i.test(url)) return false;
    await shell.openExternal(url);
    return true;
  });

  ipcMain.handle('notify', (_e, { title, body } = {}) => {
    if (!Notification.isSupported()) return false;
    const n = new Notification({
      title: title || 'Clipbook',
      body: body || '',
      icon: ICON_PATH,
      silent: true,
    });
    n.show();
    return true;
  });

  ipcMain.handle('clipboard:writeText', (_e, text) => {
    if (typeof text !== 'string') return false;
    clipboard.writeText(text);
    lastClipboardText = text.trim();
    return true;
  });
}

// ------------------------------------------------------------------
// Lifecycle
// ------------------------------------------------------------------
app.whenReady().then(() => {
  createWindow();
  createTray();
  setupIpc();
  startClipboardWatcher();

  globalShortcut.register('Alt+D', toggleWindow);
});

app.on('before-quit', () => {
  isQuitting = true;
});

app.on('will-quit', () => {
  globalShortcut.unregisterAll();
  stopClipboardWatcher();
  if (tray && !tray.isDestroyed()) {
    tray.destroy();
  }
});

app.on('window-all-closed', (e) => {
  if (!isQuitting && process.platform !== 'darwin') {
    e.preventDefault();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  } else {
    showMainWindow();
  }
});

process.on('uncaughtException', (err) => {
  console.error('[clipbook] uncaughtException:', err);
});
process.on('unhandledRejection', (err) => {
  console.error('[clipbook] unhandledRejection:', err);
});
