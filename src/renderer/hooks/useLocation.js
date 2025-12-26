import { useState, useEffect } from 'react';

/**
 * Hook per gestire il routing basato sull'hash in Electron
 * Ritorna la stringa dopo l'hash (es. #settings -> 'settings')
 */
export function useLocation() {
  // Funzione helper per pulire l'hash corrente
  const getHash = () => window.location.hash.replace('#', '') || 'main';

  const [location, setLocation] = useState(getHash());

  useEffect(() => {
    const handleHashChange = () => {
      setLocation(getHash());
    };

    // Ascolta i cambiamenti dell'URL
    window.addEventListener('hashchange', handleHashChange);

    // Cleanup dell'event listener
    return () => {
      window.removeEventListener('hashchange', handleHashChange);
    };
  }, []);

  return location;
}