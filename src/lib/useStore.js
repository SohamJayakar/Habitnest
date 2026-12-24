import { useEffect, useState } from 'react';
const STORAGE_KEY = 'habitnest-v1';

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved?.habits)) {
      return { ...saved, hasStarted: Boolean(saved.hasStarted || saved.habits.length > 0) };
    }
  } catch {
    /* storage unavailable: start with an empty tracker */
  }
  return { habits: [], accent: 'lime', hasStarted: false };
}

export function useStore() {
  const [store, setStore] = useState(load);
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch {
      /* ignore */
    }
  }, [store]);
  return [store, setStore];
}
