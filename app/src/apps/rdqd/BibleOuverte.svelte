<script lang="ts">
  // La Bible ouverte à l'endroit où l'on en est : le signet rouge dit « tu es ici ».
  import TexteMarque from '../ma-bible/composants/TexteMarque.svelte';
  import type { Marque } from '../ma-bible/surlignages.ts';
  let { livre, chapitre, verset, versets, marque, onclick }: { livre: string; chapitre: number; verset: number; versets: string[]; marque: (n: number) => Marque; onclick: () => void } = $props();
  const lus = $derived(versets.slice(verset - 1, verset + 5));
  const TRANCHES = ['var(--moyen)', 'var(--gris)', 'var(--moyen)', 'var(--gris)'];
</script>

<button type="button" class="livre" aria-label={`Ouvrir ${livre} ${chapitre} au verset ${verset}`} {onclick}>
  <svg viewBox="0 0 392 290" aria-hidden="true">
    <path d="M8 40Q100 22 196 42Q292 22 384 40L392 270Q292 254 196 276Q100 254 0 270Z" fill="var(--ombre)" transform="translate(0 12)" />
    <path d="M8 22Q100 2 196 24Q292 2 384 22L392 264Q292 246 196 272Q100 246 0 264Z" fill="var(--cadre)" stroke="var(--moyen)" />
    {#each TRANCHES as c, i (i)}
      {@const d = 16 - i * 4}
      <path d={`M${16 - i} ${24 + d}Q102 ${4 + d} 196 ${28 + d}Q290 ${4 + d} ${376 + i} ${24 + d}L${376 + i} ${238 + d}Q290 ${220 + d} 196 ${246 + d}Q102 ${220 + d} ${16 - i} ${238 + d}Z`} fill={c} />
    {/each}
    <path d="M18 22Q106 2 196 28L196 246Q106 220 18 238Z" fill="var(--page)" />
    <path d="M374 22Q286 2 196 28L196 246Q286 220 374 238Z" fill="var(--page)" />
    <path d="M196 28V246" stroke="var(--moyen)" stroke-width="1.5" />
    <path d="M191 27V244M201 27V244" stroke="var(--moyen)" stroke-opacity="0.4" stroke-width="2" />
    <path d="M188 27H204L205 282L197 270L188 284Z" fill="var(--rouge)" />
  </svg>
  <span class="gauche">
    <span class="nom">{livre}</span>
    <span class="chap">{chapitre}</span>
    <span class="trait"></span>
    <span class="v">verset {verset}</span>
  </span>
  <span class="droite">
    <span class="texte">{#each lus as t, i (i)}{@const m = marque(verset + i)}<sup>{verset + i}</sup><TexteMarque texte={t} k={m.k} mots={m.mots} />{' '}{/each}</span>
  </span>
</button>

<style>
  .livre { display: block; position: relative; width: 100%; max-width: 392px; margin: 0 auto; padding: 0; background: none; border: 0; container-type: inline-size; color: var(--page-encre); }
  svg { display: block; width: 100%; overflow: visible; }
  .gauche { position: absolute; left: 6%; top: 18%; width: 40%; display: flex; flex-direction: column; align-items: center; text-align: center; }
  .nom { font-size: 2.8cqw; font-weight: 700; letter-spacing: 0.2em; text-transform: uppercase; color: var(--page-doux); }
  .chap { font-family: var(--serif); font-size: 27cqw; line-height: 1; margin-top: 2cqw; }
  .trait { width: 9cqw; height: 1px; background: var(--moyen); margin-top: 3cqw; }
  .v { font-size: 3.3cqw; font-weight: 600; margin-top: 3cqw; }
  .droite { position: absolute; left: 54.6%; top: 15.5%; width: 38%; text-align: left; }
  .texte { display: -webkit-box; -webkit-line-clamp: 8; line-clamp: 8; -webkit-box-orient: vertical; overflow: hidden; font-family: var(--serif); font-size: 3.95cqw; line-height: 1.42; }
  sup { font-family: var(--sans); font-size: 2.3cqw; font-weight: 700; color: var(--page-doux); margin-right: 2px; }
</style>
