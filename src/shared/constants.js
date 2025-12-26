/**
 * Costanti condivise tra main e renderer process
 */

// Lingue supportate (formato ISO 639-1)
export const LANGUAGES = [
  { code: 'auto', name: 'Rileva automaticamente' },
  { code: 'it', name: 'Italiano' },
  { code: 'en', name: 'Inglese' },
  { code: 'es', name: 'Spagnolo' },
  { code: 'fr', name: 'Francese' },
  { code: 'de', name: 'Tedesco' },
  { code: 'pt', name: 'Portoghese' },
  { code: 'ru', name: 'Russo' },
  { code: 'zh', name: 'Cinese' },
  { code: 'ja', name: 'Giapponese' },
  { code: 'ko', name: 'Coreano' },
  { code: 'ar', name: 'Arabo' },
  { code: 'hi', name: 'Hindi' },
  { code: 'nl', name: 'Olandese' },
  { code: 'pl', name: 'Polacco' },
  { code: 'tr', name: 'Turco' },
  { code: 'sv', name: 'Svedese' },
  { code: 'da', name: 'Danese' },
  { code: 'fi', name: 'Finlandese' },
  { code: 'no', name: 'Norvegese' },
  { code: 'cs', name: 'Ceco' },
  { code: 'el', name: 'Greco' },
  { code: 'he', name: 'Ebraico' },
  { code: 'th', name: 'Thailandese' },
  { code: 'vi', name: 'Vietnamita' },
  { code: 'id', name: 'Indonesiano' },
  { code: 'ms', name: 'Malese' },
  { code: 'uk', name: 'Ucraino' },
  { code: 'ro', name: 'Rumeno' },
  { code: 'hu', name: 'Ungherese' },
  { code: 'bg', name: 'Bulgaro' },
  { code: 'hr', name: 'Croato' },
  { code: 'sk', name: 'Slovacco' },
  { code: 'sl', name: 'Sloveno' }
];

// API di traduzione disponibili
export const TRANSLATION_APIS = {
  MYMEMORY: 'mymemory',
  GOOGLE: 'google',
  LIBRE: 'libre'
};

// Limiti API
export const API_LIMITS = {
  [TRANSLATION_APIS.MYMEMORY]: {
    maxChars: 500,
    dailyLimit: 1000,
    rateLimit: 10 // richieste al secondo
  },
  [TRANSLATION_APIS.GOOGLE]: {
    maxChars: 5000,
    dailyLimit: null, // Illimitato
    rateLimit: 2
  },
  [TRANSLATION_APIS.LIBRE]: {
    maxChars: 5000,
    dailyLimit: null,
    rateLimit: 5
  }
};

// Timeout per le richieste
export const REQUEST_TIMEOUT = 10000; // 10 secondi

// Dimensioni massime cache
export const MAX_CACHE_SIZE = 500; // elementi
export const CACHE_EXPIRY = 7 * 24 * 60 * 60 * 1000; // 7 giorni in millisecondi

// Dimensioni massime cronologia
export const MAX_HISTORY_SIZE = 100;

// Debounce time per "traduci mentre scrivi"
export const TRANSLATE_DEBOUNCE_MS = 1000;

// Hotkeys disponibili
export const AVAILABLE_HOTKEYS = [
  'CommandOrControl+Shift+T',
  'CommandOrControl+Alt+T',
  'Alt+Shift+T',
  'CommandOrControl+Shift+Y',
  'F9',
  'F10'
];

// Temi
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system'
};

// Errori comuni
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Errore di connessione. Verifica la tua connessione internet.',
  API_LIMIT_REACHED: 'Limite API raggiunto. Passaggio ad API alternativa...',
  TRANSLATION_FAILED: 'Traduzione fallita. Riprova.',
  INVALID_LANGUAGE: 'Lingua non valida.',
  TEXT_TOO_LONG: 'Testo troppo lungo. Massimo 5000 caratteri.',
  NO_TEXT: 'Nessun testo da tradurre.'
};

// Stati di caricamento
export const LOADING_STATES = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error'
};