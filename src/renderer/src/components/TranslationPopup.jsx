import { useEffect, useState } from 'react';
import { Copy, X, ArrowLeftRight, Loader2, AlertCircle, Check } from 'lucide-react';
import useStore from '../../store/useStore';
import translationService from '../../services/translationService';
import { LANGUAGES } from '../../../shared/constants';

/**
 * Componente popup per visualizzare la traduzione
 */
export default function TranslationPopup() {
  const {
    sourceText,
    currentTranslation,
    translationStatus,
    translationError,
    settings,
    setSourceText,
    setTranslation,
    setTranslationLoading,
    setTranslationError,
    addToHistory,
    swapLanguages
  } = useStore();

  const [copied, setCopied] = useState(false);

  // Ascolta eventi di traduzione dal main process
  useEffect(() => {
    if (window.electronAPI) {
      window.electronAPI.onTranslateText(async (text) => {
        setSourceText(text);
        await handleTranslate(text);
      });

      return () => {
        window.electronAPI.removeTranslateTextListener();
      };
    }
  }, [settings]);

  /**
   * Esegue la traduzione
   */
  const handleTranslate = async (text) => {
    if (!text || text.trim().length === 0) return;

    setTranslationLoading();

    try {
      const result = await translationService.translate(
        text,
        settings.sourceLang,
        settings.targetLang
      );

      setTranslation(result);

      // Aggiungi alla cronologia
      await addToHistory({
        sourceText: text,
        translatedText: result.translatedText,
        sourceLang: result.detectedLanguage || settings.sourceLang,
        targetLang: settings.targetLang,
        api: result.api
      });
    } catch (error) {
      console.error('Errore traduzione:', error);
      setTranslationError(error.message);
    }
  };

  /**
   * Copia il testo tradotto
   */
  const handleCopy = async () => {
    if (!currentTranslation?.translatedText) return;

    try {
      if (window.electronAPI) {
        await window.electronAPI.copyToClipboard(currentTranslation.translatedText);
      } else {
        await navigator.clipboard.writeText(currentTranslation.translatedText);
      }

      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Errore copia:', error);
    }
  };

  /**
   * Chiude il popup
   */
  const handleClose = () => {
    if (window.electronAPI) {
      window.electronAPI.closePopup();
    }
  };

  /**
   * Scambia le lingue e ri-traduce
   */
  const handleSwapLanguages = async () => {
    if (settings.sourceLang === 'auto') return;

    swapLanguages();

    // Ri-traduce con le lingue scambiate
    if (currentTranslation?.translatedText) {
      await handleTranslate(currentTranslation.translatedText);
    }
  };

  // Gestione tasto ESC per chiudere
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        handleClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Ottieni nome lingua
  const getLanguageName = (code) => {
    const lang = LANGUAGES.find(l => l.code === code);
    return lang?.name || code.toUpperCase();
  };

  return (
    <div className="w-full h-full flex items-center justify-center p-2">
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl w-full max-w-md animate-scale-in">
        {/* Header with Language Selectors */}
        <div className="p-3 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between gap-2">
            {/* Lingua Source */}
            <select
              value={settings.sourceLang}
              onChange={(e) => {
                const { updateSetting } = useStore.getState();
                updateSetting('sourceLang', e.target.value);
              }}
              className="flex-1 px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>

            {/* Swap Button */}
            <button
              onClick={handleSwapLanguages}
              disabled={settings.sourceLang === 'auto'}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Scambia lingue"
            >
              <ArrowLeftRight size={18} className="text-gray-600 dark:text-gray-400" />
            </button>

            {/* Lingua Target */}
            <select
              value={settings.targetLang}
              onChange={(e) => {
                const { updateSetting } = useStore.getState();
                updateSetting('targetLang', e.target.value);
              }}
              className="flex-1 px-3 py-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded text-sm text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {LANGUAGES.filter((lang) => lang.code !== 'auto').map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.name}
                </option>
              ))}
            </select>

            {/* Close Button */}
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              title="Chiudi (ESC)"
            >
              <X size={18} className="text-gray-500 dark:text-gray-400" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 space-y-3">
          {/* Input testo originale */}
          <div>
            <label className="text-sm text-gray-600 dark:text-gray-400 mb-1 font-medium block">
              Testo da tradurre
            </label>
            <textarea
              value={sourceText}
              onChange={(e) => setSourceText(e.target.value)}
              onKeyDown={(e) => {
                if (e.ctrlKey && e.key === 'Enter') {
                  handleTranslate(sourceText);
                }
              }}
              placeholder="Digita il testo da tradurre..."
              className="w-full h-24 p-3 border border-gray-200 dark:border-gray-700 rounded-lg bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={() => handleTranslate(sourceText)}
              disabled={!sourceText.trim() || translationStatus === 'loading'}
              className="mt-2 w-full bg-blue-500 hover:bg-blue-600 disabled:bg-gray-400 text-white px-4 py-2 rounded-lg font-medium transition-colors"
            >
              {translationStatus === 'loading' ? 'Traducendo...' : 'Traduci'}
            </button>
          </div>

          {/* Traduzione */}
          <div className="bg-primary-50 dark:bg-primary-900/20 rounded-lg p-3 min-h-[80px] flex items-center justify-center">
            {translationStatus === 'loading' && (
              <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400">
                <Loader2 size={20} className="animate-spin" />
                <span className="text-sm">Traduzione in corso...</span>
              </div>
            )}

            {translationStatus === 'error' && (
              <div className="flex items-center gap-2 text-red-600 dark:text-red-400">
                <AlertCircle size={20} />
                <span className="text-sm">{translationError}</span>
              </div>
            )}

            {translationStatus === 'success' && currentTranslation && (
              <div className="w-full">
                <p className="text-sm text-primary-600 dark:text-primary-400 mb-1 font-medium">
                  Traduzione
                </p>
                <p className="text-gray-900 dark:text-gray-100 text-sm leading-relaxed">
                  {currentTranslation.translatedText}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        {translationStatus === 'success' && currentTranslation && (
          <div className="flex items-center justify-between p-3 border-t border-gray-200 dark:border-gray-700">
            <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
              <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 rounded">
                {currentTranslation.api?.toUpperCase()}
              </span>
              {currentTranslation.confidence && (
                <span>
                  Affidabilità: {Math.round(currentTranslation.confidence * 100)}%
                </span>
              )}
            </div>

            <button
              onClick={handleCopy}
              className="flex items-center gap-2 px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded-lg transition-colors text-sm font-medium"
            >
              {copied ? (
                <>
                  <Check size={16} />
                  Copiato!
                </>
              ) : (
                <>
                  <Copy size={16} />
                  Copia
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}