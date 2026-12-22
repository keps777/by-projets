<script lang="ts">
  // Le Cahier, vue « Personnes » : les miens en orbite ; celui qu'on touche, et ce que je demande pour lui.
  import Coque from '../../commun/Coque.svelte';
  import OngletsCahier from '../composants/OngletsCahier.svelte';
  import FeuillePersonne from '../composants/FeuillePersonne.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ecrirePersonne, personnes } from '../magasin.svelte.ts';
  import { basculerPorte, pluriel } from '../logique.ts';
  import { point } from '../dessins.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const gens = $derived(personnes().sort((a, b) => a.nom.localeCompare(b.nom, 'fr')));
  let choisi = $state('');
  const courant = $derived(gens.find((p) => p.id === choisi) ?? gens[0]);
  let feuille = $state<string | null>(null);
  // Huit en orbite, les autres en dessous ; la personne choisie reste visible.
  const orbite = $derived(gens.slice(0, 8));
  const autres = $derived(gens.slice(8));
  const place = (i: number) => point(186, i % 2 ? 150 : 102, -90 + (i * 360) / Math.max(orbite.length, 1));
</script>

<Coque titre="Les tiens." surtitre="Cahier" action={{ label: 'Ajouter quelqu’un', onclick: () => (feuille = 'nouveau') }} onglets={onglets('cahier')}>
  <OngletsCahier actif="personnes" />
  <div class="orbite">
    <svg viewBox="0 0 372 372" aria-hidden="true"><circle cx="186" cy="186" r="102" fill="none" stroke="var(--trait)" /><circle cx="186" cy="186" r="150" fill="none" stroke="var(--cadre)" /></svg>
    {#each orbite as p, i (p.id)}
      {@const [x, y] = place(i)}
      <button type="button" style:left="{(x / 372) * 100}%" style:top="{(y / 372) * 100}%" aria-pressed={p.id === courant?.id} aria-label={p.nom} onclick={() => (choisi = p.id)}>
        <b class:prie={p.porte.includes(jour)}>{p.nom.charAt(0).toUpperCase()}</b><span>{p.nom}</span>
      </button>
    {/each}
    <div class="centre-orbite"><strong>{gens.length}</strong><span>personne{gens.length > 1 ? 's' : ''}</span></div>
  </div>
  {#if autres.length}
    <div class="puces">{#each autres as p (p.id)}<button type="button" class="puce" aria-pressed={p.id === courant?.id} onclick={() => (choisi = p.id)}>{p.nom}</button>{/each}</div>
  {/if}
  {#if courant}
    <section class="carte pousse">
      <div class="rangee">
        <div class="corps">
          <span class="petit">{courant.nom} · {courant.cercle} · prié {courant.porte.length} fois</span>
          <span class="serif">{courant.pour || 'Que demandes-tu pour cette personne ?'}</span>
        </div>
        <button type="button" class="prier" class:fait={courant.porte.includes(jour)} aria-pressed={courant.porte.includes(jour)} onclick={() => ecrirePersonne(basculerPorte(courant, jour))}>{courant.porte.includes(jour) ? '✓ Prié' : 'J’ai prié'}</button>
      </div>
      <button type="button" class="lien gris" onclick={() => (feuille = courant.id)}>Modifier</button>
    </section>
  {:else}
    <p class="vide serif centre">Personne encore. Qui portes-tu dans ton cœur ?</p>
  {/if}
  <FeuillePersonne id={feuille} fermer={() => (feuille = null)} fait={(id) => (choisi = id)} />
</Coque>

<style>
  .orbite { position: relative; width: 100%; max-width: 372px; aspect-ratio: 1; margin: 0 auto; flex: none; }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; }
  .orbite button { position: absolute; width: 64px; transform: translate(-50%, -24px); background: none; border: 0; padding: 0; color: var(--encre); }
  .orbite button:active { transform: translate(-50%, -24px); }
  b { width: 46px; height: 46px; margin: 0 auto; border-radius: 23px; display: flex; align-items: center; justify-content: center; font-family: var(--serif); font-weight: 500; font-size: 20px; background: var(--carte-papier); border: 1px solid var(--moyen); }
  b.prie { background: var(--cadre); }
  [aria-pressed='true'] b { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .orbite button span { display: block; margin-top: 3px; font-size: 11px; color: var(--gris); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .centre-orbite { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; pointer-events: none; }
  strong { font-family: var(--serif); font-weight: 500; font-size: 40px; line-height: 1; }
  .centre-orbite span { font-size: 12px; color: var(--gris); }
  section { margin-top: auto; padding: 14px 16px 4px; }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; }
  .corps .serif { font-size: 21px; line-height: 1.2; margin-top: 2px; overflow-wrap: anywhere; }
  .prier { flex: none; min-height: 46px; padding: 0 16px; border-radius: 14px; font-weight: 600; font-size: 14px; border: 1px solid var(--encre); background: var(--encre); color: var(--papier); }
  .prier.fait { background: var(--cadre); border-color: var(--cadre); color: var(--encre); }
  .puces { flex: none; margin-bottom: 12px; }
  .vide { font-size: 22px; color: var(--gris); }
</style>
