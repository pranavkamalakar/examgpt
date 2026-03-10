'use client';

import { useState, useEffect, useCallback } from 'react';

export function useLocalStorage(key, initialValue) {
  // State to store the value
  const [storedValue, setStoredValue] = useState(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`Error loading localStorage key "${key}":`, error);
      return initialValue;
    }
  });

  const [error, setError] = useState(null);

  // Return a wrapped version of useState's setter function that persists to localStorage
  const setValue = useCallback(
    (value) => {
      try {
        setError(null);
        // Allow value to be a function so we have the same API as useState
        const valueToStore = value instanceof Function ? value(storedValue) : value;

        // Save state
        setStoredValue(valueToStore);

        // Save to localStorage
        if (typeof window !== 'undefined') {
          window.localStorage.setItem(key, JSON.stringify(valueToStore));
        }
      } catch (error) {
        setError(error.message);
        console.error(`Error setting localStorage key "${key}":`, error);
      }
    },
    [key, storedValue]
  );

  const removeValue = useCallback(() => {
    try {
      setError(null);
      setStoredValue(initialValue);

      if (typeof window !== 'undefined') {
        window.localStorage.removeItem(key);
      }
    } catch (error) {
      setError(error.message);
      console.error(`Error removing localStorage key "${key}":`, error);
    }
  }, [key, initialValue]);

  const clearAll = useCallback(() => {
    try {
      setError(null);
      if (typeof window !== 'undefined') {
        window.localStorage.clear();
      }
    } catch (error) {
      setError(error.message);
      console.error('Error clearing localStorage:', error);
    }
  }, []);

  // Sync state with localStorage when the key changes
  useEffect(() => {
    if (typeof window === 'undefined') return;

    try {
      const item = window.localStorage.getItem(key);
      if (item) {
        setStoredValue(JSON.parse(item));
      }
    } catch (error) {
      setError(error.message);
      console.error(`Error syncing localStorage key "${key}":`, error);
    }
  }, [key]);

  // Listen for changes in other tabs/windows
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleStorageChange = (e) => {
      if (e.key === key && e.newValue) {
        try {
          setStoredValue(JSON.parse(e.newValue));
        } catch (error) {
          setError(error.message);
          console.error(`Error parsing storage event for key "${key}":`, error);
        }
      } else if (e.key === key && e.newValue === null) {
        setStoredValue(initialValue);
      }
    };

    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [key, initialValue]);

  return [storedValue, setValue, removeValue, clearAll, error];
}

// Helper hook for storing objects
export function useLocalStorageObject(key, initialValue = {}) {
  return useLocalStorage(key, initialValue);
}

// Helper hook for storing arrays
export function useLocalStorageArray(key, initialValue = []) {
  return useLocalStorage(key, initialValue);
}

// Helper hook for storing booleans
export function useLocalStorageBoolean(key, initialValue = false) {
  return useLocalStorage(key, initialValue);
}

// Helper hook for storing numbers
export function useLocalStorageNumber(key, initialValue = 0) {
  return useLocalStorage(key, initialValue);
}

// Helper hook for storing strings
export function useLocalStorageString(key, initialValue = '') {
  return useLocalStorage(key, initialValue);
}
