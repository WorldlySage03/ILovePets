import { useEffect, useState } from 'react';
import { readStorage, writeStorage } from '@/utils/storage';

// useState that mirrors its value to localStorage. Used as the mock "database".
// The key must stay constant for the lifetime of the component.
export default function usePersistedState(key, initialValue) {
  const [value, setValue] = useState(() =>
    readStorage(key, typeof initialValue === 'function' ? initialValue() : initialValue)
  );

  useEffect(() => {
    writeStorage(key, value);
  }, [key, value]);

  return [value, setValue];
}
