<script lang="ts">
  // La note à revoir, sur une pile de cartes, avec les marches de la relecture espacée.
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { majNote, titreDe, type Lecture, type LivreVu, type NoteVue } from '../depot.ts';
  import { ECARTS, nomDuType, relue } from '../logique.ts';
  import { ageDit } from '../vues.ts';

  let { l, item, sur }: { l: Lecture; item: { note: NoteVue | null; livre: LivreVu | null }; sur: number } = $props();
  const auj = $derived(aujourdhui());
  const s = $derived(item.livre?.fiche.synthese);
  const n = $derived(item.note);
  const rang = $derived(n ? n.rang : (s?.rang ?? 0));
  const entete = $derived(n ? `${n.type === 'idee' ? 'Ma pensée' : nomDuType(n.type)} · ${ageDit(n.jour, auj)}` : `Synthèse · ${s ? ageDit(s.le, auj) : ''}`);
  const texte = $derived(n ? n.texte : [s?.phrase, ...(s?.idees ?? [])].filter(Boolean).join('\n\n'));
  const source = $derived(n ? `${titreDe(l, n.livre)}${n.page ? `, p. ${n.page}` : ''}` : (item.livre?.titre ?? ''));
  const vecu = () => { if (n) majNote(n, { ...relue(n, true, auj), vecu: auj }); };
</script>

<div class="pile">
  <article aria-label="À relire">
    <span class="signet-carte" aria-hidden="true"></span>
    <p class="l-sur">{entete}</p>
    <p class="texte">{texte}</p>
    {#if n?.type === 'vivre' && !n.vecu}<button type="button" class="lien" onclick={vecu}>Je l’ai vécu</button>{/if}
    <p class="bas"><span>{source}</span><span>1 / {sur}</span></p>
  </article>
</div>

<div class="marches" role="img" aria-label="Relecture à {ECARTS[rang]} jours">
  {#each ECARTS as e, i (e)}
    <span class:passe={i <= rang} class:ici={i === rang}><i></i>{e} j</span>
  {/each}
</div>

<style>
  .pile { position: relative; padding-bottom: 18px; }
  .pile::before, .pile::after { content: ''; position: absolute; border: 1px solid var(--trait); background: var(--cadre); border-radius: 12px; height: 34px; }
  .pile::before { left: 24px; right: 30px; bottom: 0; transform: rotate(1.5deg); }
  .pile::after { left: 14px; right: 12px; bottom: 9px; }
  article { position: relative; z-index: 1; display: flex; flex-direction: column; min-height: 230px; padding: 22px 24px 16px; background: var(--trait); border: 1px solid var(--milieu); border-radius: 14px; }
  .signet-carte { position: absolute; top: -1px; right: 30px; width: 22px; height: 52px; background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%); }
  article p { margin: 0; }
  .texte { flex: 1; margin: 14px 0; font-family: var(--serif); font-size: 27px; line-height: 1.35; white-space: pre-wrap; overflow-wrap: anywhere; }
  article .lien { align-self: flex-start; }
  .bas { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; color: var(--gris); }
  .marches { display: flex; justify-content: space-between; margin: 4px 6px 0; font-size: 11px; color: var(--gris); background: linear-gradient(var(--trait), var(--trait)) 0 8px / 100% 1px no-repeat; }
  .marches span { display: flex; flex-direction: column; align-items: center; gap: 6px; min-width: 30px; }
  i { width: 8px; height: 8px; margin: 3px; border-radius: 50%; border: 1px solid var(--milieu); background: var(--papier); }
  .passe i { background: var(--encre); border-color: var(--encre); }
  .ici { color: var(--encre); font-weight: 700; }
  .ici i { width: 12px; height: 12px; margin: 1px; }
</style>
