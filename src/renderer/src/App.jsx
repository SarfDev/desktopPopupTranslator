import { useEffect } from 'react';
import { useLocation } from '../hooks/useLocation';
import useStore from '../store/useStore';
import TranslationPopup from './components/TranslationPopup.jsx';
import Settings from './components/Setting.jsx';

/**
 * Componente App principale
 * Gestisce il routing tra popup e impostazioni
 */
export default function App() {
  const location = useLocation();
  const { loadSettings, initTheme } = useStore();

  useEffect(() => {
    loadSettings().then(() => {
      initTheme();
    });
  }, []);

  if (location === 'popup') {
    return <TranslationPopup />;
  }

  if (location === 'settings') {
    return <Settings />;
  }

  // Default: nascondi finestra principale
  return (
    <div className="w-screen h-screen flex items-center justify-center bg-transparent">
      <p className="text-gray-500 text-sm">Translation App Running</p>
    </div>
  );
}