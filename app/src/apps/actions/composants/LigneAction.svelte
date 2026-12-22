<script lang="ts">
  // Une action dans une liste : la date, le nom, l'heure et l'équipe.
  import Dessin from './Dessin.svelte';
  import { heure, jourCourt, jourSemaineCourt, terminee } from '../logique.ts';
  import { GENRES, type Action } from '../modele.ts';
  let { a, detail = '' }: { a: Action; detail?: string } = $props();
  const sous = $derived(detail || [heure(a.debut), terminee(a) ? `${a.direct.conversations} conversation${a.direct.conversations > 1 ? 's' : ''}` : a.equipe.length ? `${a.equipe.length + 1} en équipe` : a.lieu].filter(Boolean).join(' · '));
</script>

<a class="carte-bloc rangee" href="/actions/action/{a.id}">
  <span class="date"><b>{Number(a.jour.slice(8))}</b><small>{jourSemaineCourt(a.jour)}</small></span>
  <span class="grandit">
    <span class="titre-rang" style="display:block">{a.nom}</span>
    <span class="petit">{sous}<span class="cache">, {jourCourt(a.jour)}</span></span>
  </span>
  <span class="genre" title={GENRES[a.genre].nom}><Dessin nom={GENRES[a.genre].icone} taille={20} /></span>
</a>

<style>
  .date { flex: none; width: 46px; min-height: 50px; border-radius: 12px; background: var(--cadre); display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .date b { font-family: var(--serif); font-weight: 500; font-size: 22px; line-height: 1; }
  .date small { font-size: 11px; color: var(--gris); margin-top: 3px; }
  .genre { color: var(--gris); }
  .cache { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
</style>
