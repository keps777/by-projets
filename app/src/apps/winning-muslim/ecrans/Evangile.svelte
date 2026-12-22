<script lang="ts">
  // La bonne nouvelle en trois minutes : un dessin, quatre versets, une question.
  import Coque from '../../commun/Coque.svelte';
  import { BASE, ecran } from '../etat.svelte.ts';
  import { ETAPES, PUIS_DEMANDE } from '../contenu/evangile.ts';
  import { VERSETS } from '../contenu/versets.ts';

  let ici = $state(0);
</script>

<Coque titre="La bonne nouvelle" retour={`${BASE}/direct`} action={{ label: 'Noter la rencontre', onclick: () => { ecran.feuille = { type: 'rencontre' }; } }}>
  <div class="dessin">
    <svg viewBox="0 0 392 226" role="img" aria-label="La croix fait le pont entre nous et Dieu">
      {#each [[101, 46, 140, 76], [130, 25, 154, 70], [144, 12, 168, 63], [172, 2, 182, 58], [196, 0, 196, 56], [220, 2, 210, 58], [248, 12, 224, 63], [262, 25, 238, 70], [291, 46, 252, 76]] as l (l[0])}
        <path d={`M${l[0]} ${l[1]}L${l[2]} ${l[3]}`} stroke="var(--trait)" stroke-width="1.5" />
      {/each}
      <path d="M0 140L58 134L112 138L124 162L112 186L122 226H0Z" fill="var(--carte-papier)" stroke="var(--gris)" />
      <path d="M392 140L334 134L280 138L268 162L282 186L270 226H392Z" fill="var(--carte-papier)" stroke="var(--gris)" />
      <rect x="90" y="130" width="212" height="15" rx="3" fill="var(--encre)" />
      <rect x="188" y="52" width="15" height="166" rx="3" fill="var(--encre)" />
      <g stroke="var(--rouge)" stroke-width="2.5" fill="none" stroke-linecap="round"><circle cx="46" cy="105" r="8" fill="var(--rouge)" /><path d="M46 113v11M38 120h16M46 124l-7 10M46 124l7 10" /></g>
      <g stroke="var(--encre)" stroke-width="1.5" fill="none" stroke-linecap="round"><circle cx="346" cy="90" r="20" /><circle cx="346" cy="90" r="8" fill="var(--encre)" /><path d="M346 57v7M346 116v7M313 90h7M372 90h7M323 67l5 5M364 108l5 5M369 67l-5 5M328 108l-5 5" /></g>
      <text x="46" y="172" text-anchor="middle" font-size="13" font-weight="600">Nous</text>
      <text x="346" y="172" text-anchor="middle" font-size="13" font-weight="600">Dieu</text>
    </svg>
  </div>

  <ol class="etapes">
    {#each ETAPES as e, i (e.titre)}
      {@const v = VERSETS[e.verset]}
      <li>
        <button type="button" aria-current={ici === i ? 'step' : undefined} onclick={() => { ici = i; }}>
          <span class="no">{i + 1}</span>
          <span><span class="serif">{e.titre}</span><span class="texte">« {v.texte} »</span><span class="petit">{v.ref}{e.aussi ? ` · ${e.aussi}` : ''}</span></span>
        </button>
      </li>
    {/each}
  </ol>

  <div class="carte centre"><span class="rubrique">Puis demande</span><br><span class="serif">« {PUIS_DEMANDE} »</span></div>
</Coque>

<style>
  .etapes { list-style: none; margin: 16px 0; padding: 0; }
  li { position: relative; }
  li + li::before { content: ''; position: absolute; left: 15px; top: -6px; height: 12px; border-left: 2px solid var(--trait); }
  button { display: flex; gap: 14px; width: 100%; padding: 6px 0; background: none; border: 0; text-align: left; color: var(--encre); font: inherit; cursor: pointer; }
  button > span:last-child { display: flex; flex-direction: column; gap: 3px; }
  .no { flex: none; width: 30px; height: 30px; border-radius: 15px; background: var(--cadre); display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 14px; }
  [aria-current] .no { background: var(--rouge); color: var(--papier); }
  .texte { font-size: 14px; line-height: 1.4; }
</style>
