<script lang="ts">
  // Une étagère de dos : chaque livre ouvre sa fiche ; le signet marque celui qu'on lit.
  import { dosDe } from '../formes.ts';
  interface Dos { id: string; titre: string; total: number | null; marque?: boolean; ferme?: boolean }
  let { titre, compte, livres }: { titre: string; compte: string; livres: Dos[] } = $props();
</script>

<section class="etagere">
  <div class="tete"><h2 class="rubrique">{titre}</h2><span>{compte}</span></div>
  <div class="rang-dos">
    {#each livres as b (b.id)}
      {@const d = dosDe(b.titre, b.total)}
      <a class="dos ton{b.ferme ? 'x' : d.ton}" href="/lire/livre/{b.id}" style:width="{d.l}px" style:height="{d.h}px" aria-label={b.titre}>
        {#if b.marque}<span class="signet-dos" aria-hidden="true"></span>{/if}
        <span class="nom">{b.titre}</span>
      </a>
    {/each}
  </div>
  <div class="planche" aria-hidden="true"></div>
</section>

<style>
  .etagere { margin-top: 24px; }
  .tete { display: flex; justify-content: space-between; align-items: baseline; font-size: 12px; color: var(--gris); }
  h2 { margin: 0; font-family: var(--sans); }
  .rang-dos { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 3px; padding: 24px 8px 0; row-gap: 26px; }
  .dos { position: relative; box-sizing: border-box; display: flex; align-items: center; justify-content: center; border: 1px solid var(--milieu); border-radius: 4px 4px 1px 1px; text-decoration: none; color: var(--encre); }
  .dos::before, .dos::after { content: ''; position: absolute; left: 0; right: 0; height: 4px; border-block: 1px solid var(--milieu); }
  .dos::before { top: 8px; }
  .dos::after { bottom: 7px; height: 0; }
  .nom { writing-mode: vertical-rl; text-orientation: sideways; transform: rotate(180deg); max-height: calc(100% - 26px); overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-family: var(--serif); font-size: 14px; }
  .ton0 { background: var(--encre); color: var(--papier); }
  .ton1 { background: var(--trait); }
  .ton2 { background: var(--milieu); color: var(--papier); }
  .ton3 { background: var(--carte-papier); }
  .tonx { border-style: dashed; color: var(--gris); }
  .signet-dos { position: absolute; top: -20px; right: 8px; width: 14px; height: 33px; background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%); z-index: 1; }
  .planche { height: 13px; background: var(--trait); border-top: 2px solid var(--milieu); border-radius: 0 0 2px 2px; }
</style>
