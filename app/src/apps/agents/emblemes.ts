// L'emblème de chaque agent (24 × 24, au trait, comme apps/commun/signes.ts). Aucun logo de marque.
import type { IdAgent } from './modele.ts';

export const EMBLEMES: Record<IdAgent, string> = {
  canada: 'M12 2.5l1.6 3.6 2.4-1.1-.7 4 2.9-1.2-.6 2.6 3 .9-3.4 3 .7 2.2-4-.9.1 2.8H12V22M12 2.5l-1.6 3.6L8 5l.7 4-2.9-1.2.6 2.6-3 .9 3.4 3-.7 2.2 4-.9-.1 2.8H12',
  usa: 'M12 3l2.6 5.5 6 .8-4.4 4.1 1.1 5.9L12 16.4l-5.3 2.9 1.1-5.9-4.4-4.1 6-.8z',
  cameroun: 'M12 2.5a9.5 9.5 0 1 0 0 19a9.5 9.5 0 1 0 0-19zM12 7.5l1.3 2.8 3 .4-2.2 2 .6 3L12 14.2l-2.7 1.5.6-3-2.2-2 3-.4z',
  ia: 'M7 7h10v10H7zM10 3v4M14 3v4M10 17v4M14 17v4M3 10h4M3 14h4M17 10h4M17 14h4M10 10h4v4h-4z',
  applis: 'M6 16v-5a6 6 0 0 1 12 0v5l2 2H4zM10 20.5a2 2 0 0 0 4 0M12 3V2',
  jo2028: 'M8.5 9h7l-2 12h-3zM12 2.5c2.5 2 3 4 1.5 6.5h-3C9 6.5 9.5 4.5 12 2.5zM12 6.5c.8.6 1 1.4.5 2.5',
  godlogic: 'M12 3v17M7 20.5h10M4.5 7h15M12 4.5l-1 2.5M7 7l-3 7h6zM17 7l-3 7h6zM4 14a3 2 0 0 0 6 0M14 14a3 2 0 0 0 6 0',
  ztf: 'M3 5.5c3-1 6-.8 9 1c3-1.8 6-2 9-1v13c-3-1-6-.8-9 1c-3-1.8-6-2-9-1zM12 6.5v13',
  wli: 'M3 10v4h3l7 4.5V5.5L6 10zM16 9a4 4 0 0 1 0 6M18.5 6.5a7.5 7.5 0 0 1 0 11'
};
