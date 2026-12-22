<script lang="ts">
  // La pile des livres finis cette année, couchés les uns sur les autres ; chacun ouvre sa fiche.
  import { dosDe } from '../formes.ts';
  let { livres }: { livres: { id: string; titre: string; total: number | null }[] } = $props();
  const vus = $derived(livres.slice(0, 9));
  const autres = $derived(livres.length - vus.length);
</script>

<div class="pile">
  {#each vus as b (b.id)}
    {@const d = dosDe(b.titre, b.total)}
    <a class="ton{d.ton}" href="/lire/livre/{b.id}" style:height="{Math.round(d.l * 0.66)}px" style:width="{68 + (d.h % 34)}%"><span>{b.titre}</span></a>
  {/each}
  {#if autres > 0}<a class="plus" href="/lire/livres?v=finis">{autres} {autres > 1 ? 'autres' : 'autre'} depuis janvier</a>{/if}
  {#if !livres.length}<p class="plus">Le premier livre que tu finis se posera ici.</p>{/if}
</div>

<style>
  .pile { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 2px; border-bottom: 12px solid var(--trait); box-shadow: inset 0 -2px 0 var(--milieu); padding-bottom: 4px; }
  a { box-sizing: border-box; display: flex; align-items: center; justify-content: center; min-width: 0; min-height: 20px; border: 1px solid var(--milieu); border-inline: 6px double var(--milieu); border-radius: 4px; color: var(--encre); text-decoration: none; }
  span { padding: 0 6px; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; font-family: var(--serif); font-size: 13px; }
  .ton0 { background: var(--encre); color: var(--papier); }
  .ton1 { background: var(--trait); }
  .ton2 { background: var(--milieu); color: var(--papier); }
  .ton3 { background: var(--carte-papier); }
  .plus { width: 92%; min-height: 30px; margin: 0; padding: 4px 8px; box-sizing: border-box; border: 1px dashed var(--milieu); border-radius: 4px; display: flex; align-items: center; justify-content: center; text-align: center; font-family: var(--serif); font-size: 13px; color: var(--gris); }
</style>
