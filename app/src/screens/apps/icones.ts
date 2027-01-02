// L'icône d'une tuile (spec §49). Nos applications : la nôtre (/applis). Les autres : la vraie icône, lue sur les
// serveurs d'Apple (rien n'est copié dans le dépôt). Sinon un signe au trait ; sinon rien, et la tuile garde ses initiales.
import type { NomSigne } from '../../apps/commun/signes.ts';
import { APPLIS } from '../../apps/registre.ts';
import { LIENS, SITES } from './defauts.ts';
import { sansAccents, type Lien } from './logique.ts';

export type Icone = { image: string } | { signe: NomSigne } | null;

const APPLE = 'https://is1-ssl.mzstatic.com/image/thumb/';
// Adresses rendues par la recherche officielle d'Apple (itunes.apple.com/lookup), relevées le 28/12/2026.
const DISTANTES: Record<string, string> = {
  claude: 'Purple211/v4/c5/0b/08/c50b0874-fc39-c053-d8b2-746cdf69d982/AppIcon-0-0-1x_U007epad-0-0-0-1-0-0-85-220.png',
  chatgpt: 'Purple211/v4/79/d5/73/79d57389-3bdc-2667-60a5-bdbfe128f6a5/AppIcon-0-0-1x_U007epad-0-0-0-1-0-0-85-220.png',
  gemini: 'Purple221/v4/6b/0f/0c/6b0f0cc0-8996-e680-a9f7-f6dc48ff9f4a/AppIcon-0-0-1x_U007epad-0-0-0-1-0-0-0-0-85-220.png',
  grok: 'Purple221/v4/d3/c2/1b/d3c21b38-e64c-29a7-0779-da58cd980db0/AppIcon-0-0-1x_U007epad-0-0-0-1-0-0-85-220.png',
  perplexity: 'Purple221/v4/fa/86/09/fa860938-23b7-bed5-670b-f0136908f7a4/AppIcon-0-0-1x_U007epad-0-0-0-1-0-85-220.png',
  notebooklm: 'Purple221/v4/7f/c2/97/7fc29741-9e3b-15f8-0a3d-f0fe090a2339/gemini_notebook_ios-0-0-1x_U007epad-0-0-0-1-0-0-0-0-85-220.png',
  whatsapp: 'Purple221/v4/23/2f/43/232f435a-134a-6d3c-19c4-89b50bf25852/AppIcon-0-0-1x_U007epad-0-0-0-1-0-0-sRGB-0-85-220.png',
  messages: 'Purple221/v4/fc/8d/32/fc8d32a0-86a7-83d8-7045-57b4b3e71a0b/messagesCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  messenger: 'Purple211/v4/ec/00/fa/ec00fab5-a1ae-922f-7274-e1256753dc83/AppIcon-0-0-1x_U007epad-0-1-0-sRGB-85-220.png',
  telegram: 'Purple221/v4/86/65/85/866585fb-bc8a-cdfd-df18-759409d68938/Telegram-0-0-1x_U007epad-0-1-0-85-220.png',
  discord: 'Purple221/v4/8c/c4/64/8cc464b3-39ae-5fdc-6b72-3011f0305781/AppIcon-0-0-1x_U007epad-0-1-0-85-220.png',
  telephone: 'Purple211/v4/a3/68/84/a36884f9-3c1d-7424-aa64-eb9523b99c33/phoneCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  facetime: 'Purple211/v4/b1/05/6a/b1056a9b-6401-b268-31db-89e724d65054/facetimeCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  mail: 'Purple221/v4/6e/20/b2/6e20b217-8f80-9b20-136f-50ee09e2937c/mailCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  gmail: 'Purple221/v4/1c/e8/97/1ce897e9-f41e-1997-be2c-7e59182a76ea/gmail_2026_ios-0-0-1x_U007epad-0-0-0-1-0-0-0-0-85-220.png',
  outlook: 'Purple221/v4/77/d9/31/77d9311c-e81e-3964-489c-19a3833e8d12/AppIcon-outlook.prod-0-0-1x_U007epad-0-1-0-0-0-85-220.png',
  camera: 'Purple211/v4/fd/d6/b2/fdd6b24d-071d-b41d-045c-b72aa99cf9fa/cameraCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  photos: 'Purple221/v4/72/6e/79/726e7943-4a7d-091d-3c55-1d46477cdf08/photosCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  tiktok: 'Purple211/v4/6f/68/66/6f686648-0461-6a4b-03dc-aefd10ff85e1/TikTok_AppIcon26-0-0-1x_U007epad-0-1-0-85-220.png',
  instagram: 'Purple211/v4/5d/98/51/5d98512a-c223-3a97-feee-5a77f92cf44a/Prod-0-0-1x_U007epad-0-0-0-1-0-0-sRGB-85-220.png',
  youtube: 'Purple221/v4/cf/ba/d3/cfbad38b-4063-8c53-7905-955799cb51fa/logo_youtube_2024_q4_color-0-0-1x_U007emarketing-0-0-0-7-0-0-0-85-220.png',
  linkedin: 'Purple221/v4/8d/8e/e7/8d8ee7e0-5de7-7991-77c6-d1cd93c919f1/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png',
  facebook: 'Purple211/v4/e5/3b/aa/e53baaed-2cb9-2fea-c17c-44ae9755e437/Icon-Production-0-0-1x_U007epad-0-1-0-sRGB-85-220.png',
  x: 'Purple211/v4/d3/48/49/d3484936-afa9-2221-710e-468a8ce83cc0/ProductionAppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png',
  snapchat: 'Purple221/v4/93/55/a0/9355a08e-d413-1f85-3ab7-2364f8a19abc/AppIcon-0-0-1x_U007epad-0-1-0-85-220.png',
  drive: 'Purple221/v4/97/a8/1a/97a81a80-725d-978f-0291-99ec770c9f05/drive_2026_ios-0-0-1x_U007epad-0-0-0-1-0-0-sRGB-0-0-85-220.png',
  docs: 'Purple211/v4/87/55/87/87558771-2947-362c-b5c8-d6724c2f4b42/docs_2026_ios-0-0-1x_U007epad-0-0-0-1-0-0-0-0-85-220.png',
  notion: 'Purple221/v4/07/76/b9/0776b948-de2f-a297-6382-c6f48362e57d/AppIconProd-0-0-1x_U007epad-0-0-0-1-0-0-85-220.png',
  zoom: 'Purple211/v4/fe/f7/12/fef71268-8aa5-6b44-0697-414b6a2c00b6/AppIconInternal-0-0-1x_U007epad-0-1-0-0-85-220.png',
  meet: 'Purple211/v4/7e/28/21/7e28215c-e20b-2932-3713-f37b64998171/meet_2026_ios-0-0-1x_U007epad-0-0-0-1-0-0-0-85-220.png',
  teams: 'Purple221/v4/66/3d/0b/663d0b8b-cb2c-927a-79c4-2881b6c06717/AppIcon-0-0-1x_U007epad-0-1-0-0-85-220.png',
  notes: 'Purple211/v4/e8/53/65/e853659a-0888-7264-743e-0e3875d1505f/notesCalistoga-0-0-1x_U007epad-0-1-85-220.png',
  fichiers: 'Purple221/v4/35/df/6a/35df6a7a-b5e0-9221-4a90-1dee835fe6ca/filesCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  canva: 'Purple211/v4/a2/0e/67/a20e67d1-f489-26da-9adf-dc6aafae93df/AppIcon-0-0-1x_U007epad-0-11-0-85-220.png',
  capcut: 'Purple211/v4/2f/0b/cb/2f0bcb5e-9047-edcd-319c-6e38589117a9/AppIcon-0-0-1x_U007emarketing-0-8-0-85-220.png',
  calendrier: 'Purple221/v4/ca/5a/cd/ca5acd85-c64d-f468-00f9-50fdc4819e59/calendarCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  rappels: 'Purple211/v4/4b/b4/39/4bb43986-4714-adc7-459a-1b7c7aafff1d/remindersCalistoga-0-0-1x_U007epad-0-1-0-0-85-220.png',
  horloge: 'Purple211/v4/c0/8e/d2/c08ed244-21b1-9bce-7199-2417712ae123/clockCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  calculette: 'Purple211/v4/f4/35/37/f435379c-2c09-a52a-1bbc-326d8cd54853/calculatorCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  wallet: 'Purple221/v4/d5/62/70/d5627022-54a9-0a77-03f0-bcdd4e86c8ac/walletCalistoga-0-0-1x_U007ephone-0-1-0-85-220.png',
  paypal: 'Purple221/v4/66/95/68/66956867-8531-3abf-5f47-f69c07b70289/AppIcon-0-0-1x_U007ephone-0-1-0-0-85-220.png',
  musique: 'Purple221/v4/ef/cf/1e/efcf1ef2-c20a-0363-c9eb-4f1de6bad7ec/musicValkyrie-0-0-1x_U007epad-0-1-0-85-220.png',
  spotify: 'Purple221/v4/b6/7e/e9/b67ee97c-2d08-5e8d-b010-730e05436421/AppIcon-0-0-1x_U007epad-0-1-0-0-85-220.png',
  podcasts: 'Purple211/v4/5c/81/5a/5c815a55-9527-cd1d-447e-0ae63055a66b/podcastsCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  netflix: 'Purple221/v4/e0/ae/ba/e0aebafc-ce8d-c03a-24e2-4170b869db28/AppIcon-0-0-1x_U007epad-0-1-0-sRGB-0-85-220.png',
  plans: 'Purple211/v4/98/53/2e/98532ed4-879d-02f7-5021-84082f28593e/mapsCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  'google-maps': 'Purple211/v4/c6/e9/65/c6e9659d-5554-35a8-5b67-d500214c93c3/maps_2025-0-0-1x_U007epad-0-0-0-1-0-0-sRGB-0-0-85-220.png',
  safari: 'Purple211/v4/9b/4a/12/9b4a12c2-7ea9-9e38-4d4f-f1342b310519/safariCalistoga-0-0-1x_U007epad-0-1-0-85-220.png',
  sante: 'Purple221/v4/37/14/87/3714873e-e70d-4bcf-0ff8-2904f45fc1d7/healthCalistoga-0-0-1x_U007epad-0-1-0-85-220.png'
};
// Sans icône sûre chez Apple : un signe.
const SANS: Record<string, NomSigne> = { higgsfield: 'etincelle', reglages: 'rouage', banque: 'banque', 'nouveau-mail': 'plume' };

const site = (url: string): string => (url.startsWith('https://') ? url.slice(8).split(/[/?#]/)[0].replace(/^www\./, '') : '');
const parCle = (cle: string): Icone => (DISTANTES[cle] ? { image: `${APPLE}${DISTANTES[cle]}/128x128bb.jpg` } : SANS[cle] ? { signe: SANS[cle] } : null);

/** Par l'adresse d'abord (même renommée, la tuile garde son icône), puis par le nom exact, puis par le site. */
export function iconeDe(l: Pick<Lien, 'nom' | 'url'>): Icone {
  const nous = APPLIS.find((a) => a.base === l.url);
  if (nous) return { image: `/applis/${nous.id}-180.png` };
  const nom = sansAccents(l.nom), hote = site(l.url);
  const origine = LIENS.filter((o) => o.id.startsWith('a-'));
  const connu = origine.find((o) => o.url === l.url) ?? origine.find((o) => sansAccents(o.nom) === nom) ?? origine.find((o) => hote && site(SITES[o.id] ?? o.url) === hote);
  return connu ? parCle(connu.id.slice(2)) : null;
}
