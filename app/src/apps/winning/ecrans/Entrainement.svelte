<script lang="ts">
  // S'entraîner au calme : cinq situations inventées, pour répondre vite le jour venu.
  import Coque from '../../commun/Coque.svelte';
  import { SCENARIOS } from '../contenu/scenarios.ts';
  import { onglets } from '../onglets.ts';

  let n = $state(0), choix = $state<number | null>(null), valide = $state(false), bonnes = $state(0);
  const s = $derived(SCENARIOS[n]);
  const fini = $derived(n >= SCENARIOS.length);
  function avancer() {
    if (fini) { n = 0; bonnes = 0; choix = null; valide = false; }
    else if (!valide) { valide = true; if (choix === s.bon) bonnes++; }
    else { n++; choix = null; valide = false; }
  }
</script>

<Coque surtitre={fini ? 'Entraînement' : `Entraînement · ${n + 1} sur ${SCENARIOS.length}`} titre={fini ? 'Terminé' : 'Que réponds-tu ?'} retour="/winning/parcours" onglets={onglets('parcours')}
  action={{ label: fini ? 'Recommencer' : !valide ? 'Valider' : n + 1 === SCENARIOS.length ? 'Voir le résultat' : 'Suivant', desactive: !fini && choix === null, onclick: avancer }}>
  <div class="barre" aria-hidden="true">{#each SCENARIOS as _, i (i)}<span class:faite={i < n || (i === n && valide)}></span>{/each}</div>
  {#if fini}
    <p class="score serif-titre">{bonnes} sur {SCENARIOS.length}</p>
    <p class="vide">Refais-le jusqu’à ce que la question vienne toute seule.</p>
  {:else}
    <svg class="dessin" viewBox="0 0 392 290" role="img" aria-label="{s.qui} dit : {s.dit.join(' ')}">
      <circle class="onde" cx="106" cy="200" r="78" />
      <circle class="tete-fond" cx="106" cy="200" r="62" />
      <circle class="tete" cx="106" cy="182" r="22" />
      <path class="tete" d="M66 246C68 218 86 208 106 208S144 218 146 246C134 257 121 262 106 262S78 257 66 246Z" />
      <path class="bulle" d="M40 8H372a18 18 0 0 1 18 18V104a18 18 0 0 1 -18 18H152L118 146L120 122H40a18 18 0 0 1 -18 -18V26a18 18 0 0 1 18 -18Z" />
      <text class="dit" x="206" y="56">{s.dit[0]}</text><text class="dit" x="206" y="90">{s.dit[1]}</text>
      <text class="qui" x="222" y="208">{s.qui}</text><text class="invente" x="222" y="234">Situation inventée</text>
    </svg>
    <div class="pile" role="group" aria-label="Répliques">
      {#each s.choix as c, i (i)}
        <button type="button" class="carte choix" aria-pressed={choix === i} disabled={valide} class:bonne={valide && i === s.bon} onclick={() => (choix = i)}>
          {c}{#if valide && i === s.bon}<span class="note">✓ La meilleure réplique</span>{/if}
        </button>
      {/each}
    </div>
    {#if valide}
      <p class="explication" role="status"><b>{choix === s.bon ? 'Oui.' : 'Pas tout à fait.'}</b> {s.pourquoi}</p>
    {/if}
  {/if}
</Coque>

<style>
  .barre { display: flex; gap: 6px; margin-bottom: 14px; }
  .barre span { flex: 1; height: 5px; border-radius: 3px; background: var(--trait); }
  .barre span.faite { background: var(--encre); }
  .onde { fill: none; stroke: var(--trait); stroke-width: 2; stroke-dasharray: 2 7; stroke-linecap: round; }
  .tete-fond { fill: var(--carte-papier); stroke: var(--gris); stroke-width: 1.5; }
  .tete { fill: var(--encre); }
  .bulle { fill: var(--carte-papier); stroke: var(--encre); stroke-width: 1.5; }
  text { fill: var(--encre); font-family: var(--serif); font-weight: 500; }
  .dit { font-size: 25px; text-anchor: middle; }
  .qui { font-size: 24px; }
  .invente { font-family: var(--sans); font-weight: 400; font-size: 14px; fill: var(--gris); }
  .choix { font-size: 15px; line-height: 1.4; min-height: 52px; }
  .choix[aria-pressed='true'] { border-color: var(--encre); border-width: 2px; }
  .choix:disabled { color: var(--gris); }
  .choix.bonne { color: var(--encre); border-color: var(--encre); }
  .choix .note { display: block; margin-top: 4px; }
  .explication { margin-top: 16px; font-size: 15px; line-height: 1.5; }
  .score { text-align: center; font-size: 56px; margin: 40px 0 0; }
</style>
