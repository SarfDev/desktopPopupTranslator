import { useState } from 'react';
import { Search, Copy, Trash2, ArrowRight, Clock } from 'lucide-react';
import useStore from '../../store/useStore';
import { LANGUAGES } from '../../../shared/constants';

/**
 * Componente per visualizzare la cronologia delle traduzioni
 */
export default function HistoryList() {
  const { history, deleteHistoryItem } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);

  /**
   * Filtra la cronologia in base alla query di ricerca
   */
  const filteredHistory = history.filter(item => {
    const query = searchQuery.toLowerCase();
    return (
      item.sourceText?.toLowerCase().includes(query) ||
      item.translatedText?.toLowerCase().includes(query)
    );
  });

  /**
   * Copia il testo negli appunti
   */
  const handleCopy = async (text, id) => {
    try {
      if (window.electronAPI) {
        await window.electronAPI.copyToClipboard(text);
      } else {
        await navigator.clipboard.writeText(text);
      }

      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error('Errore copia:', error);
    }
  };

  /**
   * Elimina un elemento dalla cronologia
   */
  const handleDelete = async (timestamp) => {
    await deleteHistoryItem(timestamp);
  };

  /**
   * Formatta la data
   */
  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Adesso';
    if (diffMins < 60) return `${diffMins} min fa`;
    if (diffHours < 24) return `${diffHours} ore fa`;
    if (diffDays < 7) return `${diffDays} giorni fa`;

    return date.toLocaleDateString('it-IT', {
      day: 'numeric',
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    });
  };

  /**
   * Ottieni nome lingua
   */
  const getLanguageName = (code) => {
    const lang = LANGUAGES.find(l => l.code === code);
    return lang?.name || code.toUpperCase();
  };

  if (history.length === 0) {
    return (
      <div className="text-center py-12">
        <Clock size={48} className="mx-auto text-gray-300 dark:text-gray-600 mb-4" />
        <p className="text-gray-500 dark:text-gray-400">
          Nessuna traduzione nella cronologia
        </p>
        <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">
          Le tue traduzioni appariranno qui
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Barra di ricerca */}
      <div className="relative">
        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Cerca nelle traduzioni..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-400"
        />
      </div>

      {/* Lista cronologia */}
      <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
        {filteredHistory.length === 0 ? (
          <p className="text-center py-8 text-gray-500 dark:text-gray-400">
            Nessun risultato trovato
          </p>
        ) : (
          filteredHistory.map((item, index) => (
            <div
              key={item.timestamp || index}
              className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors group"
            >
              {/* Header con lingue e data */}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                  <span className="font-medium">
                    {getLanguageName(item.sourceLang)}
                  </span>
                  <ArrowRight size={14} />
                  <span className="font-medium">
                    {getLanguageName(item.targetLang)}
                  </span>
                  {item.api && (
                    <span className="px-2 py-0.5 bg-gray-200 dark:bg-gray-700 rounded text-[10px]">
                      {item.api.toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-400 dark:text-gray-500">
                    {formatDate(item.timestamp)}
                  </span>

                  {/* Azioni */}
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => handleCopy(item.translatedText, item.timestamp)}
                      className="p-1.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                      title="Copia traduzione"
                    >
                      {copiedId === item.timestamp ? (
                        <span className="text-green-600 text-xs">✓</span>
                      ) : (
                        <Copy size={14} className="text-gray-500 dark:text-gray-400" />
                      )}
                    </button>
                    <button
                      onClick={() => handleDelete(item.timestamp)}
                      className="p-1.5 hover:bg-red-100 dark:hover:bg-red-900/20 rounded transition-colors"
                      title="Elimina"
                    >
                      <Trash2 size={14} className="text-red-500" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Testi */}
              <div className="space-y-2">
                <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                  {item.sourceText}
                </p>
                <p className="text-sm text-gray-900 dark:text-white font-medium line-clamp-2">
                  {item.translatedText}
                </p>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Footer con contatore */}
      <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
        <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
          {filteredHistory.length} {filteredHistory.length === 1 ? 'traduzione' : 'traduzioni'}
          {searchQuery && ` trovate per "${searchQuery}"`}
        </p>
      </div>
    </div>
  );
}