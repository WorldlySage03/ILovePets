import { useEffect } from 'react';

// Calls handler when the user presses outside the element in `ref`.
export default function useClickOutside(ref, handler) {
  useEffect(() => {
    function onPress(event) {
      if (ref.current && !ref.current.contains(event.target)) handler();
    }
    document.addEventListener('mousedown', onPress);
    return () => document.removeEventListener('mousedown', onPress);
  }, [ref, handler]);
}
