<script lang="ts">
  // La Bible ouverte à l'endroit où l'on en est : le signet rouge dit « tu es ici ». Basse, pour laisser voir la suite de l'accueil.
  import TexteMarque from '../ma-bible/composants/TexteMarque.svelte';
  import type { Marque } from '../ma-bible/surlignages.ts';
  let { livre, chapitre, verset, versets, marque, onclick }: { livre: string; chapitre: number; verset: number; versets: string[]; marque: (n: number) => Marque; onclick: () => void } = $props();
  const lus = $derived(versets.slice(verset - 1, verset + 4));
  const TRANCHES = ['var(--moyen)', 'var(--gris)', 'var(--moyen)'];
</script>

<button type="button" class="livre" aria-label={`Ouvrir ${livre} ${chapitre} au verset ${verset}`} {onclick}>
  <svg viewBox="0 0 392 172" aria-hidden="true">
    <path d="M8 24Q100 8 196 26Q292 8 384 24L392 154Q292 140 196 160Q100 140 0 154Z" fill="var(--ombre)" transform="translate(0 10)" />
    <path d="M8 14Q100 -2 196 16Q292 -2 384 14L392 152Q292 138 196 158Q100 138 0 152Z" fill="var(--cadre)" stroke="var(--moyen)" />
    {#each TRANCHES as c, i (i)}
      {@const d = 12 - i * 4}
      <path d={`M${16 - i} ${14 + d}Q102 ${-2 + d} 196 ${18 + d}Q290 ${-2 + d} ${376 + i} ${14 + d}L${376 + i} ${134 + d}Q290 ${118 + d} 196 ${140 + d}Q102 ${118 + d} ${16 - i} ${134 + d}Z`} fill={c} />
    {/each}
    <path d="M18 13Q106 -3 196 18L196 140Q106 120 18 134Z" fill="var(--page)" />
    <path d="M374 13Q286 -3 196 18L196 140Q286 120 374 134Z" fill="var(--page)" />
    <path d="M196 18V140" stroke="var(--moyen)" stroke-width="1.5" />
    <path d="M191 17V139M201 17V139" stroke="var(--moyen)" stroke-opacity="0.4" stroke-width="2" />
    <path d="M188 17H204L205 170L197 160L188 172Z" fill="var(--rouge)" />
  </svg>
  <span class="gauche">
    <span class="nom">{livre}</span>
    <span class="chap">{chapitre}</span>
    <span class="v">verset {verset}</span>
  </span>
  <span class="droite">
    <span class="texte">{#each lus as t, i (i)}{@const m = marque(verset + i)}<sup>{verset + i}</sup><TexteMarque texte={t} k={m.k} mots={m.mots} />{' '}{/each}</span>
  </span>
</button>

<style>
  .livre { display: block; position: relative; flex: none; width: 100%; max-width: 392px; margin: 0 auto; padding: 0; background: none; border: 0; container-type: inline-size; color: var(--page-encre); }
  svg { display: block; width: 100%; overflow: visible; }
  .gauche { position: absolute; left: 6%; top: 13%; width: 40%; display: flex; flex-direction: column; align-items: center; text-align: center; }
  .nom { font-size: 2.8cqw; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: var(--page-doux); }
  .chap { font-family: var(--serif); font-size: 17cqw; line-height: 1; margin-top: 1cqw; }
  .v { font-size: 3.3cqw; font-weight: 600; margin-top: 1cqw; }
  .droite { position: absolute; left: 54.6%; top: 12%; width: 38%; text-align: left; }
  .texte { display: -webkit-box; -webkit-line-clamp: 5; line-clamp: 5; -webkit-box-orient: vertical; overflow: hidden; font-family: var(--serif); font-size: 3.7cqw; line-height: 1.36; }
  sup { font-family: var(--sans); font-size: 2.3cqw; font-weight: 700; color: var(--page-doux); margin-right: 2px; }
</style>
