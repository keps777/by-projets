<script lang="ts">
  // « Pour qui » : la pastille du destinataire, et son volet (préréglages des Rapports, au besoin point par point).
  import Volet from '../../ui/Volet.svelte';
  import { presetActif } from './logique.ts';
  import { initiale } from './vue.ts';
  import { etat } from './etat.svelte.ts';

  let ouvert = $state(false);
  const actif = $derived(presetActif(etat.presets, etat.selection, etat.ids));
  const codes = (ids: string[]) => etat.prepares.filter((p) => ids.includes(p.point.id)).map((p) => p.point.code).join(' · ');
  const basculer = (id: string) => etat.choisir(etat.selection.includes(id) ? etat.selection.filter((x) => x !== id) : [...etat.selection, id]);
</script>

<button type="button" class="pastille" aria-haspopup="dialog" onclick={() => (ouvert = true)}>
  <span class="rond" aria-hidden="true">{etat.lettre}</span>
  <span class="pour">Pour</span>
  <span class="nom">{etat.destinataire}</span>
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>
</button>

<Volet {ouvert} onfermer={() => (ouvert = false)} label="Pour qui">
  <h2>Pour qui ?</h2>
  {#each etat.presets as p (p.id)}
    <button type="button" class="preset" aria-pressed={actif?.id === p.id} aria-label={p.nom} onclick={() => etat.choisir(p.points)}>
      <span class="rond" aria-hidden="true">{initiale(p.nom, p.points.length)}</span>
      <span class="corps"><span class="titre">{p.nom}</span><span class="codes">{codes(p.points)}</span></span>
    </button>
  {/each}
  <div class="tete"><span class="rubrique">Ajuster les points</span><span>{etat.selection.length} sur {etat.ids.length}</span></div>
  <div class="points" role="group" aria-label="Points à envoyer">
    {#each etat.prepares as p (p.point.id)}
      <button type="button" class="code" aria-pressed={etat.selection.includes(p.point.id)} onclick={() => basculer(p.point.id)}>{p.point.code}</button>
    {/each}
  </div>
  <button type="button" class="bon" onclick={() => (ouvert = false)}>C’est bon</button>
</Volet>

<style>
  .pastille { align-self: flex-start; max-width: 100%; display: inline-flex; align-items: center; gap: 8px; min-height: 48px; padding: 0 14px 0 4px; border-radius: 24px; border: 1px solid var(--trait); background: var(--carte-papier); color: var(--encre); font-size: 14px; font-weight: 600; }
  .pastille .rond { width: 40px; height: 40px; border-radius: 20px; background: var(--encre); color: var(--papier); font-size: 20px; }
  .rond { flex: none; display: inline-flex; align-items: center; justify-content: center; font-family: var(--serif); }
  .pour { font-weight: 500; color: var(--gris); }
  .nom { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
  h2 { font-size: 30px; margin: -6px 0 0; }
  .preset { flex: none; display: flex; align-items: center; gap: 14px; width: 100%; padding: 12px 16px; text-align: left; border-radius: 18px; border: 1px solid var(--trait); background: none; color: var(--encre); }
  .preset .rond { width: 48px; height: 48px; border-radius: 24px; border: 1.5px solid currentColor; font-size: 23px; }
  .preset[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .corps { min-width: 0; display: flex; flex-direction: column; gap: 3px; }
  .titre { font-family: var(--serif); font-size: 21px; overflow-wrap: anywhere; }
  .codes { font-size: 12px; font-weight: 600; overflow-wrap: anywhere; opacity: 0.75; }
  .tete { display: flex; justify-content: space-between; gap: 12px; font-size: 13px; color: var(--gris); margin-top: 6px; }
  .points { display: grid; grid-template-columns: repeat(auto-fill, minmax(84px, 1fr)); gap: 8px; }
  .code { min-height: 44px; padding: 4px 6px; border-radius: 22px; border: 1px solid var(--trait); background: none; color: var(--encre); font-size: 13px; font-weight: 700; overflow-wrap: anywhere; }
  .code[aria-pressed='true'] { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .bon { flex: none; min-height: 56px; border-radius: 16px; border: 0; background: var(--encre); color: var(--papier); font-size: 16px; font-weight: 600; }
</style>
