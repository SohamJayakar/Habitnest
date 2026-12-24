import { useEffect, useState } from 'react';
import { seed } from './habits.js';

const STORAGE_KEY = 'habitnest-v1';

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved?.habits)) return saved;
  } catch {
    /* storage unavailable: use sample data */
  }
  return seed();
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
