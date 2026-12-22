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

// « /RDQD » ou « /Rdqd » ouvre la même application que « /rdqd ».
const premier = location.pathname.split('/')[1] ?? '';
if (premier !== premier.toLowerCase() && APPLIS.some((a) => a.id === premier.toLowerCase())) {
  location.replace(`/${premier.toLowerCase()}${location.pathname.slice(premier.length + 1)}${location.search}${location.hash}`);
}

mount(App, { target: document.getElementById('app')! });

demarrerPwa();
