import { useState } from 'react';

const useLocalStorage = <T>(key: string, initialValue: T) => {
  const [storedValue, setStoredValue] = useState<T>(() => {
    try {
      const item = window.localStorage.getItem(key);
      const parsed: unknown = item ? JSON.parse(item) : initialValue;
      // Saved data is trusted as written by this app; callers convert older formats
      return parsed as T;
    } catch (e) {
      return initialValue;
    }
  });

  const setValue = (value: T | ((previous: T) => T)) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (e) {
    }
  };

  return [storedValue, setValue] as const;
};

export default useLocalStorage;
