import { useState, useEffect } from 'react';

export function useLocalStorage<T>(key: string, initialValue: T) {
  // Initialize state with stored value or fallback
  const [value, setValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      
      return item ? (JSON.parse(item) as T) : initialValue;
    } catch (error) {
      console.error('useLocalStorage: read error', error);
      return initialValue;
    }
  });

  // Update localStorage whenever state changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (error) {
      console.error('useLocalStorage: write error', error);
    }
  }, [key, value]);

  // Listen for changes from other tabs or windows
  useEffect(() => {
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === key) {
        try {
          const newValue =
            event.newValue === null
              ? initialValue
              : (JSON.parse(event.newValue) as T);
          setValue(newValue);
        } catch (error) {
          console.error('useLocalStorage: sync error', error);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => window.removeEventListener('storage', handleStorageChange);
  }, [key, initialValue]);

  return [value, setValue] as const;
}
