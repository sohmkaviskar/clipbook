const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('clipbook', {
  // Auto-start
  getAutoStart: () => ipcRenderer.invoke('autoStart:get'),
  setAutoStart: (enabled) => ipcRenderer.invoke('autoStart:set', enabled),

  // Always on top
  setAlwaysOnTop: (enabled) => ipcRenderer.invoke('alwaysOnTop:set', enabled),

  // Hide-on-blur
  getHideOnBlur: () => ipcRenderer.invoke('hideOnBlur:get'),
  setHideOnBlur: (enabled) => ipcRenderer.invoke('hideOnBlur:set', enabled),
  onHideOnBlurChange: (cb) => {
    const handler = (_e, enabled) => cb(enabled);
    ipcRenderer.on('hideOnBlur:changed', handler);
    return () => ipcRenderer.removeListener('hideOnBlur:changed', handler);
  },

  // Auto clipboard capture
  getAutoClipboard: () => ipcRenderer.invoke('autoClipboard:get'),
  setAutoClipboard: (enabled) => ipcRenderer.invoke('autoClipboard:set', enabled),
  onClipboardChange: (cb) => {
    const handler = (_e, text) => cb(text);
    ipcRenderer.on('clipboard:changed', handler);
    return () => ipcRenderer.removeListener('clipboard:changed', handler);
  },
  onAutoClipboardChange: (cb) => {
    const handler = (_e, enabled) => cb(enabled);
    ipcRenderer.on('autoClipboard:changed', handler);
    return () => ipcRenderer.removeListener('autoClipboard:changed', handler);
  },
  writeClipboard: (text) => ipcRenderer.invoke('clipboard:writeText', text),

  // Fullscreen
  enterFullScreen: () => ipcRenderer.invoke('fullscreen:enter'),
  exitFullScreen: () => ipcRenderer.invoke('fullscreen:exit'),
  toggleFullScreen: () => ipcRenderer.invoke('fullscreen:toggle'),
  getFullScreen: () => ipcRenderer.invoke('fullscreen:get'),
  onFullScreenChange: (cb) => {
    const handler = (_e, isFs) => cb(isFs);
    ipcRenderer.on('fullscreen:changed', handler);
    return () => ipcRenderer.removeListener('fullscreen:changed', handler);
  },

  // File dialogs
  saveFile: (options) => ipcRenderer.invoke('dialog:saveFile', options),
  openFile: (options) => ipcRenderer.invoke('dialog:openFile', options),

  // Shell / notifications
  openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url),
  notify: (opts) => ipcRenderer.invoke('notify', opts),

  // Quit
  quit: () => ipcRenderer.invoke('app:quit'),
});
