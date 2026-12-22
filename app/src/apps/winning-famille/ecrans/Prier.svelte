<script lang="ts">
  // 4. Prier pour les miens : une bougie, un proche à la fois.
  import { untrack } from 'svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Bougie from '../dessins/Bougie.svelte';
  import Verset from '../composants/Verset.svelte';
  import Vide from '../composants/Vide.svelte';
  import { aPorter } from '../logique.ts';
  import { VERSETS } from '../modele.ts';
  import { aPoint, compterPriere, ecrireProche, prier, proche, proches } from '../magasin.ts';

  let { id = '' }: { id?: string } = $props();
  // La file est figée à l'entrée : le proche demandé, puis ceux qui n'ont pas encore été portés aujourd'hui.
  const file = untrack(() => {
    const autres = aPorter(proches()).filter((p) => p.id !== id && !p.prie.includes(aujourdhui())).map((p) => p.id);
    if (proche(id)) return [id, ...autres];
    return autres.length ? autres : aPorter(proches()).map((p) => p.id);
  });
  const debut = Date.now();
  let rang = $state(0);
  let fini = $state(false);
  let minutes = $state(0);
  let compte = $state(false);
  let ajout = $state('');
  let choisies = $state<string[]>([]);
  const lui = $derived(proche(file[rang] ?? ''));

  function amen() {
    if (lui) prier(lui.id);
    choisies = []; ajout = '';
    if (rang + 1 < file.length) rang += 1;
    else { fini = true; minutes = Math.max(1, Math.round((Date.now() - debut) / 60000)); }
  }
  function ajouter(e: Event) {
    e.preventDefault();
    const t = ajout.trim();
    if (lui && t && !lui.intentions.includes(t)) ecrireProche({ ...lui, intentions: [...lui.intentions, t] });
    ajout = '';
  }
  const fermer = () => routeur.retour('/winning-famille');
  const basculer = (t: string) => { choisies = choisies.includes(t) ? choisies.filter((x) => x !== t) : [...choisies, t]; };
</script>

<div class="signet plein">
  <span class="ruban" aria-hidden="true"></span>
  <div class="defile">
    <button type="button" class="fermer" onclick={fermer}>‹ Fermer</button>
    {#if file.length > 1}<div class="barres" aria-label="Proche {rang + 1} sur {file.length}" role="img">{#each file as x, i (x)}<i class:fait={i < rang || fini} class:ici={i === rang && !fini}></i>{/each}</div>{/if}
    {#if !file.length}
      <Vide titre="Personne à porter" texte="Ajoute d’abord un proche dans « Ma famille »." />
    {:else}
      <Bougie />
      {#if fini}
        <h1>Amen.</h1>
        <p class="discret centre">{file.length} proche{file.length > 1 ? 's' : ''} porté{file.length > 1 ? 's' : ''} devant Dieu.</p>
      {:else if lui}
        <h1>{lui.nom}</h1>
        <div class="intentions">
          {#each lui.intentions as t (t)}<button type="button" class="puce" aria-pressed={choisies.includes(t)} onclick={() => basculer(t)}>{t}</button>{/each}
        </div>
        <form onsubmit={ajouter}><input class="champ" aria-label="Ajouter une intention pour {lui.nom}" placeholder="Que demandes-tu pour {lui.nom} ?" enterkeyhint="done" bind:value={ajout} /></form>
      {/if}
      <Verset v={VERSETS.priere} />
    {/if}
  </div>
  <footer>
    {#if fini}
      {#if aPoint('PA')}
        <button type="button" class="second" disabled={compte} onclick={() => (compte = compterPriere(minutes * 60))}>{compte ? 'Compté au point PA' : `Compter ${minutes} min au point PA`}</button>
      {/if}
      <button type="button" class="noir" onclick={fermer}>Terminer</button>
    {:else if file.length}
      <button type="button" class="noir" onclick={amen}>{rang + 1 < file.length ? 'Amen, suivant' : 'Amen'}</button>
    {/if}
  </footer>
</div>

<style>
  .plein { height: 100dvh; display: flex; flex-direction: column; position: relative; }
  .ruban { position: absolute; top: 0; right: 30px; width: 22px; height: calc(var(--haut-sûr) + 64px); background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% calc(100% - 13px), 0 100%); }
  .defile { flex: 1; min-height: 0; overflow-y: auto; padding: calc(var(--haut-sûr) + 14px) 24px 16px; }
  .fermer { min-height: 44px; background: none; border: 0; padding: 0; font-size: 15px; }
  .plein .fermer { color: var(--gris); }
  .barres { display: flex; gap: 6px; margin: 6px 46px 14px 0; }
  .barres i { flex: 1; height: 4px; border-radius: 2px; background: var(--cadre); }
  .barres i.fait { background: var(--encre); }
  .barres i.ici { background: var(--rouge); }
  h1 { text-align: center; font-size: 46px; margin: 18px 0 10px; overflow-wrap: anywhere; }
  .centre { text-align: center; }
  .intentions { display: flex; flex-wrap: wrap; justify-content: center; gap: 8px; margin-bottom: 10px; }
  .champ { text-align: center; }
  footer { flex: none; display: flex; flex-direction: column; gap: 8px; padding: 8px 20px calc(var(--bas-sûr) + 16px); }
  .noir, .second { min-height: 58px; border-radius: 16px; font-size: 16px; font-weight: 600; border: 1px solid var(--encre); }
  .plein .noir { background: var(--encre); color: var(--papier); }
  .second { background: none; }
  .second:disabled { opacity: 0.5; }
</style>
