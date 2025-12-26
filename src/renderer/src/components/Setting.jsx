import { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Globe, Keyboard, Moon, Sun, Monitor, Trash2, Download } from 'lucide-react';
import useStore from '../../store/useStore';
import { LANGUAGES, AVAILABLE_HOTKEYS, THEMES } from '../../../shared/constants';
import HistoryList from './HistoryList';

/**
 * Componente per le impostazioni dell'app
 */
export default function Settings() {
  const {
    settings,
    updateSetting,
    theme,
    setTheme,
    history,
    clearHistory,
    loadHistory
  } = useStore();

  const [activeTab, setActiveTab] = useState('general');
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  useEffect(() => {
    loadHistory();
  }, []);

  /**
   * Esporta la cronologia come JSON
   */
  const handleExportHistory = () => {
    if (history.length === 0) return;

    const dataStr = JSON.stringify(history, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = `translation-history-${Date.now()}.json`;
    link.click();
    
    URL.revokeObjectURL(url);
  };

  /**
   * Cancella la cronologia con conferma
   */
  const handleClearHistory = async () => {
    if (!showClearConfirm) {
      setShowClearConfirm(true);
      setTimeout(() => setShowClearConfirm(false), 3000);
      return;
    }

    await clearHistory();
    setShowClearConfirm(false);
  };

  const tabs = [
    { id: 'general', label: 'Generale', icon: SettingsIcon },
    { id: 'languages', label: 'Lingue', icon: Globe },
    { id: 'shortcuts', label: 'Shortcuts', icon: Keyboard },
    { id: 'history', label: 'Cronologia', icon: Download }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-4xl mx-auto px-6 py-4">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
            <SettingsIcon size={28} className="text-primary-600" />
            Impostazioni
          </h1>
        </div>

        {/* Tabs */}
        <div className="max-w-4xl mx-auto px-6">
          <div className="flex gap-1">
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors relative ${
                    activeTab === tab.id
                      ? 'text-primary-600 dark:text-primary-400'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  <Icon size={18} />
                  {tab.label}
                  {activeTab === tab.id && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary-600 dark:bg-primary-400" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Generale */}
        {activeTab === 'general' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Aspetto
              </h2>

              <div className="space-y-4">
                <label className="block">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                    Tema
                  </span>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: THEMES.LIGHT, label: 'Chiaro', icon: Sun },
                      { value: THEMES.DARK, label: 'Scuro', icon: Moon },
                      { value: THEMES.SYSTEM, label: 'Sistema', icon: Monitor }
                    ].map(({ value, label, icon: Icon }) => (
                      <button
                        key={value}
                        onClick={() => setTheme(value)}
                        className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-all ${
                          theme === value
                            ? 'border-primary-600 bg-primary-50 dark:bg-primary-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        <Icon size={24} className={theme === value ? 'text-primary-600' : 'text-gray-600 dark:text-gray-400'} />
                        <span className={`text-sm font-medium ${theme === value ? 'text-primary-600' : 'text-gray-700 dark:text-gray-300'}`}>
                          {label}
                        </span>
                      </button>
                    ))}
                  </div>
                </label>

                <label className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={settings.autoTranslate}
                    onChange={(e) => updateSetting('autoTranslate', e.target.checked)}
                    className="w-5 h-5 text-primary-600 rounded focus:ring-primary-500"
                  />
                  <div>
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300 block">
                      Traduci automaticamente
                    </span>
                    <span className="text-xs text-gray-500 dark:text-gray-400">
                      Traduce automaticamente quando selezioni del testo
                    </span>
                  </div>
                </label>
              </div>
            </div>
          </div>
        )}

        {/* Lingue */}
        {activeTab === 'languages' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Lingue Predefinite
              </h2>

              <div className="grid md:grid-cols-2 gap-6">
                <label className="block">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                    Lingua Sorgente
                  </span>
                  <select
                    value={settings.sourceLang}
                    onChange={(e) => updateSetting('sourceLang', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 dark:text-white"
                  >
                    {LANGUAGES.map(lang => (
                      <option key={lang.code} value={lang.code}>
                        {lang.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="block">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                    Lingua Destinazione
                  </span>
                  <select
                    value={settings.targetLang}
                    onChange={(e) => updateSetting('targetLang', e.target.value)}
                    className="w-full px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 dark:text-white"
                  >
                    {LANGUAGES.filter(l => l.code !== 'auto').map(lang => (
                      <option key={lang.code} value={lang.code}>
                        {lang.name}
                      </option>
                    ))}
                  </select>
                </label>
              </div>

              <p className="mt-4 text-sm text-gray-600 dark:text-gray-400">
                💡 Suggerimento: Usa "Rileva automaticamente" come lingua sorgente per traduzioni più veloci.
              </p>
            </div>
          </div>
        )}

        {/* Shortcuts */}
        {activeTab === 'shortcuts' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Scorciatoie da Tastiera
              </h2>

              <label className="block">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 block">
                  Hotkey Traduzione
                </span>
                <select
                  value={settings.hotkey}
                  onChange={(e) => updateSetting('hotkey', e.target.value)}
                  className="w-full px-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 dark:text-white"
                >
                  {AVAILABLE_HOTKEYS.map(key => (
                    <option key={key} value={key}>
                      {key.replace('CommandOrControl', window.electronAPI?.isMac ? '⌘' : 'Ctrl')}
                    </option>
                  ))}
                </select>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  Premi questa combinazione dopo aver selezionato del testo per tradurlo
                </p>
              </label>

              <div className="mt-6 p-4 bg-gray-50 dark:bg-gray-900 rounded-lg">
                <h3 className="font-medium text-gray-900 dark:text-white mb-3">
                  Altre Scorciatoie
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Impostazioni</span>
                    <kbd className="px-2 py-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded">
                      {window.electronAPI?.isMac ? '⌘' : 'Ctrl'} + Shift + S
                    </kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Chiudi Popup</span>
                    <kbd className="px-2 py-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded">
                      Esc
                    </kbd>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Cronologia */}
        {activeTab === 'history' && (
          <div className="space-y-6">
            <div className="bg-white dark:bg-gray-800 rounded-lg p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                  Cronologia Traduzioni
                </h2>
                <div className="flex gap-2">
                  {history.length > 0 && (
                    <>
                      <button
                        onClick={handleExportHistory}
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                      >
                        <Download size={16} />
                        Esporta
                      </button>
                      <button
                        onClick={handleClearHistory}
                        className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors ${
                          showClearConfirm
                            ? 'bg-red-600 text-white hover:bg-red-700'
                            : 'text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20'
                        }`}
                      >
                        <Trash2 size={16} />
                        {showClearConfirm ? 'Conferma Cancellazione' : 'Cancella Tutto'}
                      </button>
                    </>
                  )}
                </div>
              </div>

              <HistoryList />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}