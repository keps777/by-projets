import { mount } from 'svelte';
import '@fontsource-variable/bricolage-grotesque/opsz.css';
import '@fontsource-variable/geist';
import '@fontsource/geist-mono/500.css';
import '@fontsource/instrument-serif/400.css';
import '@fontsource/instrument-serif/400-italic.css';
import './ui/tokens.css';
import App from './App.svelte';
import { demarrerPwa } from './pwa.ts';
import { APPLIS } from './apps/registre.ts';
import PageJesus from './screens/jesus/PageJesus.svelte';
import { estPageJesus, iconeDuChemin } from './screens/jesus/icones.ts';
import { estInstallee } from './screens/accueil/push.ts';
import { routeur, retourApresConnexion } from './routeur.svelte.ts';

// « /RDQD » ou « /Rdqd » ouvre la même application que « /rdqd ».
const premier = location.pathname.split('/')[1] ?? '';
if (premier !== premier.toLowerCase() && APPLIS.some((a) => a.id === premier.toLowerCase())) {
  location.replace(`/${premier.toLowerCase()}${location.pathname.slice(premier.length + 1)}${location.search}${location.hash}`);
}

// Icônes « J E S U S » du dock (spec §45) : ouverte depuis son icône, /jesus/<id> devient l'écran voulu ; dans Safari,
// elle reste la page d'installation.
const icone = estInstallee() ? iconeDuChemin(location.pathname) : undefined;
if (icone) {
  retourApresConnexion.icone = icone.cible;
  routeur.aller(icone.cible, true);
}

mount(estPageJesus(location.pathname) ? PageJesus : App, { target: document.getElementById('app')! });

demarrerPwa();
