import axios from 'axios';
import { TRANSLATION_APIS, API_LIMITS, REQUEST_TIMEOUT, ERROR_MESSAGES } from '../../shared/constants';

// Configurazione API da variabili d'ambiente
const LIBRETRANSLATE_URL = import.meta.env.VITE_LIBRETRANSLATE_URL || 'https://libretranslate.com';

/**
 * Service per gestire le traduzioni con fallback automatico tra API
 */
class TranslationService {
  constructor() {
    this.currentAPI = TRANSLATION_APIS.MYMEMORY;
    this.apiQueue = [
      TRANSLATION_APIS.MYMEMORY,
      TRANSLATION_APIS.LIBRE
    ];
    this.requestCounts = {};
    this.lastRequestTime = {};
  }

  /**
   * Traduce il testo usando l'API corrente con fallback automatico
   */
  async translate(text, sourceLang = 'auto', targetLang = 'it') {
    if (!text || text.trim().length === 0) {
      throw new Error(ERROR_MESSAGES.NO_TEXT);
    }

    if (text.length > 5000) {
      throw new Error(ERROR_MESSAGES.TEXT_TOO_LONG);
    }

    // Controlla cache
    const cacheKey = this.getCacheKey(text, sourceLang, targetLang);
    const cached = await this.getFromCache(cacheKey);
    
    if (cached) {
      return cached;
    }

    // Prova le API in sequenza fino a trovarne una che funziona
    let lastError = null;
    
    for (const apiName of this.apiQueue) {
      try {
        // Rispetta rate limiting
        await this.waitForRateLimit(apiName);

        let result;
        switch (apiName) {
          case TRANSLATION_APIS.MYMEMORY:
            result = await this.translateWithMyMemory(text, sourceLang, targetLang);
            break;
          case TRANSLATION_APIS.LIBRE:
            result = await this.translateWithLibre(text, sourceLang, targetLang);
            break;
          default:
            continue;
        }

        // Salva in cache e ritorna
        if (result && result.translatedText) {
          await this.saveToCache(cacheKey, result);
          this.currentAPI = apiName;
          return result;
        }
      } catch (error) {
        console.error(`Errore con API ${apiName}:`, error.message);
        lastError = error;
        continue; // Prova la prossima API
      }
    }

    // Se tutte le API falliscono
    throw lastError || new Error(ERROR_MESSAGES.TRANSLATION_FAILED);
  }

  /**
   * MyMemory Translation API
   */
  async translateWithMyMemory(text, sourceLang, targetLang) {
    const langPair = sourceLang === 'auto' ? `en|${targetLang}` : `${sourceLang}|${targetLang}`;
    
    const response = await axios.get('https://api.mymemory.translated.net/get', {
      params: {
        q: text,
        langpair: langPair
      },
      timeout: REQUEST_TIMEOUT
    });

    if (response.data && response.data.responseData) {
      const data = response.data.responseData;
      
      return {
        translatedText: data.translatedText,
        detectedLanguage: sourceLang === 'auto' ? this.detectLanguageFromMyMemory(data) : sourceLang,
        confidence: data.match || 0,
        api: TRANSLATION_APIS.MYMEMORY
      };
    }

    throw new Error('Invalid MyMemory response');
  }

  /**
   * Google Translate API (non ufficiale)
   */
  async translateWithGoogle(text, sourceLang, targetLang) {
    const source = sourceLang === 'auto' ? 'auto' : sourceLang;
    
    const response = await axios.post(
      'https://translate.googleapis.com/translate_a/single',
      null,
      {
        params: {
          client: 'gtx',
          sl: source,
          tl: targetLang,
          dt: 't',
          q: text
        },
        timeout: REQUEST_TIMEOUT
      }
    );

    if (response.data && Array.isArray(response.data) && response.data[0]) {
      const translatedText = response.data[0]
        .map(item => item[0])
        .filter(Boolean)
        .join('');

      const detectedLang = response.data[2] || source;

      return {
        translatedText,
        detectedLanguage: detectedLang,
        confidence: 1,
        api: TRANSLATION_APIS.GOOGLE
      };
    }

    throw new Error('Invalid Google Translate response');
  }

  /**
   * LibreTranslate API
   */
  async translateWithLibre(text, sourceLang, targetLang) {
    const baseUrl = 'https://libretranslate.com'; // Istanza pubblica
    
    const response = await axios.post(
      `${baseUrl}/translate`,
      {
        q: text,
        source: sourceLang === 'auto' ? 'auto' : sourceLang,
        target: targetLang,
        format: 'text'
      },
      {
        headers: {
          'Content-Type': 'application/json'
        },
        timeout: REQUEST_TIMEOUT
      }
    );

    if (response.data && response.data.translatedText) {
      return {
        translatedText: response.data.translatedText,
        detectedLanguage: response.data.detectedLanguage?.language || sourceLang,
        confidence: response.data.detectedLanguage?.confidence || 1,
        api: TRANSLATION_APIS.LIBRE
      };
    }

    throw new Error('Invalid LibreTranslate response');
  }

  /**
   * Rileva la lingua da MyMemory response
   */
  detectLanguageFromMyMemory(data) {
    // MyMemory non fornisce lingua rilevata, quindi facciamo del nostro meglio
    if (data.match && data.match > 0.5) {
      return 'auto';
    }
    return 'auto';
  }

  /**
   * Rate limiting
   */
  async waitForRateLimit(apiName) {
    const limit = API_LIMITS[apiName];
    if (!limit || !limit.rateLimit) return;

    const now = Date.now();
    const lastRequest = this.lastRequestTime[apiName] || 0;
    const minInterval = 1000 / limit.rateLimit;

    const timeSinceLastRequest = now - lastRequest;
    if (timeSinceLastRequest < minInterval) {
      const waitTime = minInterval - timeSinceLastRequest;
      await new Promise(resolve => setTimeout(resolve, waitTime));
    }

    this.lastRequestTime[apiName] = Date.now();
  }

  /**
   * Genera chiave cache
   */
  getCacheKey(text, sourceLang, targetLang) {
    return `${sourceLang}_${targetLang}_${text.substring(0, 100)}`;
  }

  /**
   * Ottieni dalla cache
   */
  async getFromCache(key) {
    if (!window.electronAPI) return null;
    
    try {
      const cached = await window.electronAPI.getCache(key);
      
      if (cached && cached.value) {
        // Controlla se la cache è ancora valida (7 giorni)
        const age = Date.now() - (cached.timestamp || 0);
        const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 giorni
        
        if (age < maxAge) {
          return cached.value;
        }
      }
    } catch (error) {
      console.error('Errore lettura cache:', error);
    }
    
    return null;
  }

  /**
   * Salva nella cache
   */
  async saveToCache(key, value) {
    if (!window.electronAPI) return;
    
    try {
      await window.electronAPI.setCache(key, value);
    } catch (error) {
      console.error('Errore scrittura cache:', error);
    }
  }

  /**
   * Rileva automaticamente la lingua
   */
  async detectLanguage(text) {
    try {
      const response = await axios.post(
        'https://libretranslate.com/detect',
        { q: text },
        {
          headers: { 'Content-Type': 'application/json' },
          timeout: 5000
        }
      );

      if (response.data && response.data[0]) {
        return {
          language: response.data[0].language,
          confidence: response.data[0].confidence
        };
      }
    } catch (error) {
      console.error('Errore rilevamento lingua:', error);
    }

    return { language: 'auto', confidence: 0 };
  }
}

// Export singleton
export default new TranslationService();