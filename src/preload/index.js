import { contextBridge, ipcRenderer } from 'electron';
import { electronAPI } from '@electron-toolkit/preload';

// API personalizzata per la traduzione
const api = {
  // Settings
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),

  // History
  getHistory: () => ipcRenderer.invoke('get-history'),
  addToHistory: (item) => ipcRenderer.invoke('add-to-history', item),
  clearHistory: () => ipcRenderer.invoke('clear-history'),

  // Cache
  getCache: (key) => ipcRenderer.invoke('get-cache', key),
  setCache: (key, value) => ipcRenderer.invoke('set-cache', key, value),

  // Clipboard
  copyToClipboard: (text) => ipcRenderer.invoke('copy-to-clipboard', text),

  // Window Control
  closePopup: () => ipcRenderer.send('close-popup'),

  // Event Listeners
  onTranslateText: (callback) => {
    ipcRenderer.on('translate-text', (event, text) => callback(text));
  },
  removeTranslateTextListener: () => {
    ipcRenderer.removeAllListeners('translate-text');
  },

  // Platform Info
  platform: process.platform,
  isWindows: process.platform === 'win32',
  isMac: process.platform === 'darwin',
  isLinux: process.platform === 'linux'
};

// Esponi le API
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld('electron', electronAPI);
    contextBridge.exposeInMainWorld('electronAPI', api);
  } catch (error) {
    console.error(error);
  }
} else {
  window.electron = electronAPI;
  window.electronAPI = api;
}