import { useEffect } from 'react';

const DEFAULT_TITLE = 'ILovePets | Adopt, Buy & Rescue';

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ILovePets` : DEFAULT_TITLE;
  }, [title]);
}
