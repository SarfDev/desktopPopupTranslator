import { create } from 'zustand';
import { LOADING_STATES, THEMES } from '../../shared/constants';

/**
 * Store globale con Zustand
 */
const useStore = create((set, get) => ({
  // ========== Settings ==========
  settings: {
    sourceLang: 'auto',
    targetLang: 'it',
    hotkey: 'F9',
    autoTranslate: false,
    theme: THEMES.SYSTEM
  },

  setSettings: async (newSettings) => {
    set({ settings: newSettings });
    
    if (window.electronAPI) {
      try {
        await window.electronAPI.saveSettings(newSettings);
      } catch (error) {
        console.error('Errore salvataggio impostazioni:', error);
      }
    }
  },

  loadSettings: async () => {
    if (window.electronAPI) {
      try {
        const settings = await window.electronAPI.getSettings();
        if (settings) {
          set({ settings });
        }
      } catch (error) {
        console.error('Errore caricamento impostazioni:', error);
      }
    }
  },

  updateSetting: (key, value) => {
    const newSettings = { ...get().settings, [key]: value };
    get().setSettings(newSettings);
  },

  // ========== Translation State ==========
  currentTranslation: null,
  translationStatus: LOADING_STATES.IDLE,
  translationError: null,
  sourceText: '',

  setSourceText: (text) => set({ sourceText: text }),

  setTranslation: (translation) => {
    set({
      currentTranslation: translation,
      translationStatus: LOADING_STATES.SUCCESS,
      translationError: null
    });
  },

  setTranslationLoading: () => {
    set({
      translationStatus: LOADING_STATES.LOADING,
      translationError: null
    });
  },

  setTranslationError: (error) => {
    set({
      translationStatus: LOADING_STATES.ERROR,
      translationError: error,
      currentTranslation: null
    });
  },

  clearTranslation: () => {
    set({
      currentTranslation: null,
      translationStatus: LOADING_STATES.IDLE,
      translationError: null,
      sourceText: ''
    });
  },

  // ========== History ==========
  history: [],

  loadHistory: async () => {
    if (window.electronAPI) {
      try {
        const history = await window.electronAPI.getHistory();
        set({ history: history || [] });
      } catch (error) {
        console.error('Errore caricamento cronologia:', error);
      }
    }
  },

  addToHistory: async (item) => {
    if (window.electronAPI) {
      try {
        const newHistory = await window.electronAPI.addToHistory(item);
        set({ history: newHistory });
      } catch (error) {
        console.error('Errore aggiunta cronologia:', error);
      }
    }
  },

  clearHistory: async () => {
    if (window.electronAPI) {
      try {
        await window.electronAPI.clearHistory();
        set({ history: [] });
      } catch (error) {
        console.error('Errore cancellazione cronologia:', error);
      }
    }
  },

  deleteHistoryItem: async (timestamp) => {
    const newHistory = get().history.filter(item => item.timestamp !== timestamp);
    set({ history: newHistory });
    
    // Salva la nuova cronologia
    if (window.electronAPI) {
      try {
        // Cancella e ri-popola
        await window.electronAPI.clearHistory();
        for (const item of newHistory) {
          await window.electronAPI.addToHistory(item);
        }
      } catch (error) {
        console.error('Errore eliminazione elemento cronologia:', error);
      }
    }
  },

  // ========== UI State ==========
  theme: THEMES.SYSTEM,

  setTheme: (theme) => {
    set({ theme });
    get().updateSetting('theme', theme);
    applyTheme(theme);
  },

  initTheme: () => {
    const savedTheme = get().settings.theme || THEMES.SYSTEM;
    set({ theme: savedTheme });
    applyTheme(savedTheme);
  },

  // ========== Language Swap ==========
  swapLanguages: () => {
    const { settings } = get();
    const { sourceLang, targetLang } = settings;
    
    // Non fare swap se sourceLang è 'auto'
    if (sourceLang === 'auto') return;

    get().setSettings({
      ...settings,
      sourceLang: targetLang,
      targetLang: sourceLang
    });
  }
}));

/**
 * Applica il tema al documento
 */
function applyTheme(theme) {
  const root = document.documentElement;
  
  if (theme === THEMES.DARK) {
    root.classList.add('dark');
  } else if (theme === THEMES.LIGHT) {
    root.classList.remove('dark');
  } else {
    // System theme
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (prefersDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }
}

// Ascolta i cambiamenti del tema di sistema
if (typeof window !== 'undefined') {
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', (e) => {
    const store = useStore.getState();
    if (store.theme === THEMES.SYSTEM) {
      applyTheme(THEMES.SYSTEM);
    }
  });
}

export default useStore;