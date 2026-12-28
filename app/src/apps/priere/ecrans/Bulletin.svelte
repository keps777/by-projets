<script lang="ts">
  // Un bulletin : toucher la puce dit « j'ai prié » ; « Prier ce bulletin » lance le chrono sur son onglet.
  import Coque from '../../commun/Coque.svelte';
  import Points from '../composants/Points.svelte';
  import FeuilleBulletin from '../composants/FeuilleBulletin.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ajouterJours } from '@core/dates.ts';
  import { bulletins, cocher, jourPriere, themes } from '../magasin.svelte.ts';
  import { themeDe } from '../themes.ts';
  import { cocherPendant, lancerChrono } from '../chrono.svelte.ts';
  import { dernierAvant, faitsDu, joursComplets } from '../bulletins.ts';
  import { cleBulletin } from '../libre.ts';
  import { pluriel } from '../logique.ts';
  import { jourCourt, ui } from '../etat.svelte.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  // Pendant le chrono, les coches vont au jour où il a commencé.
  const jour = $derived(ui.libre ? jourPriere() : aujourdhui());
  const b = $derived(bulletins().find((x) => x.id === id));
  const faits = $derived(b ? faitsDu(b, jour) : []);
  const avant = $derived(b ? dernierAvant(b, jour) : null);
  const complets = $derived(b ? joursComplets(b) : 0);
  let feuille = $state<string | null>(null);
  const theme = $derived(b ? themes().find((t) => t.cle === themeDe(b, themes())) : undefined);

  const action = $derived(b ? { label: 'Prier ce bulletin', onclick: () => lancerChrono(theme?.cle ?? cleBulletin(b.id)) } : null);
</script>

<Coque titre={b?.titre ?? 'Bulletin'} surtitre={theme ? `Bulletin · ${theme.nom}` : 'Bulletin de prière'} retour="/priere/bulletins" {action} onglets={onglets('bulletins')}>
  {#if b}
    <div class="compte">
      <p><b class="sf" role="status">{faits.length}/{b.sujets.length}</b><span class="petit">{faits.length === b.sujets.length ? 'Tout est porté aujourd’hui.' : 'priés aujourd’hui'}</span></p>
      <button type="button" class="lien gris" onclick={() => (feuille = b.id)}>Modifier</button>
    </div>
    <div class="barre" aria-hidden="true"><i style:width="{b.sujets.length ? (100 * faits.length) / b.sujets.length : 0}%"></i></div>
    <Points points={b.sujets.map((s) => ({ ...s, fait: faits.includes(s.id) }))} basculer={(s) => { if (ui.libre) cocherPendant(b.id, s); else cocher(b.id, s, jour); }} />
    {#if avant}
      <p class="discret centre">{avant.jour === ajouterJours(jour, -1) ? 'Hier' : `Le ${jourCourt(avant.jour)}`} : {avant.n}/{b.sujets.length}{complets ? ` · prié en entier ${pluriel(complets, 'jour')}` : ''}</p>
    {/if}
  {:else}
    <p class="discret centre">Ce bulletin n’existe plus.</p>
  {/if}
  <FeuilleBulletin id={feuille} fermer={() => (feuille = null)} supprime={() => routeur.aller('/priere/bulletins', true)} />
</Coque>

<style>
  .compte { display: flex; justify-content: space-between; align-items: flex-end; flex: none; }
  .compte p { display: flex; align-items: baseline; gap: 10px; margin: 0; }
  .compte b { font-size: 44px; font-weight: 500; line-height: 1; font-variant-numeric: tabular-nums; }
  .compte .lien { font-size: 14px; }
  .barre { height: 8px; margin: 12px 0 6px; border-radius: 4px; background: var(--trait); overflow: hidden; flex: none; }
  .barre i { display: block; height: 100%; background: var(--encre); transition: width 0.3s; }
</style>
