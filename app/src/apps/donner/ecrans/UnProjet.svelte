<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Chemin from '../composants/Chemin.svelte';
  import Dessin from '../composants/Dessin.svelte';
  import Oeil from '../composants/Oeil.svelte';
  import { dateLongue } from '../dates.ts';
  import { ecrireProjet, projet } from '../depot.ts';
  import { borner } from '../logique.ts';
  import { montantVu } from '../montant.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  let voir = $state(false);
  const p = $derived(projet(id));
  const c = $derived(p?.compteur ?? null);
  const suivante = $derived(p?.etapes.find((e) => !e.fait) ?? null);

  function compter(delta: number) {
    if (p?.compteur) ecrireProjet({ ...p, compteur: { ...p.compteur, fait: borner(p.compteur.fait + delta, 0, p.compteur.total) } });
  }
  function basculer(etape: string) {
    if (p) ecrireProjet({ ...p, etapes: p.etapes.map((e) => (e.id === etape ? { ...e, fait: !e.fait } : e)) });
  }
  const action = $derived(
    c && c.fait < c.total ? { label: `Un de plus · ${c.libelle}`, onclick: () => compter(1) }
    : suivante ? { label: 'Étape franchie', onclick: () => basculer(suivante.id) }
    : null);
  const surtitre = $derived([p?.jour ? dateLongue(p.jour) : '', p?.pour ?? ''].filter(Boolean).join(' · '));
</script>

<Coque titre={p?.titre ?? 'Introuvable'} {surtitre} retour="/donner/projets" onglets={onglets('projets')} {action}>
  {#if !p}
    <p class="dn-vide">Ce projet n’est plus là.</p>
  {:else}
    {#if p.etapes.length}<Chemin etapes={p.etapes} {basculer} />{/if}
    {#if c}
      <div class="dn-carte compteur">
        <div class="dn-entre">
          <span class="dn-titre">{c.libelle}</span>
          <span class="serif-titre nombre" aria-live="polite" data-testid="compte">{c.fait}<small>&nbsp;/ {c.total}</small></span>
        </div>
        <Dessin {p} />
        <button type="button" class="lien gris" disabled={c.fait === 0} onclick={() => compter(-1)}>Retirer un</button>
      </div>
    {/if}
    {#if p.budget !== null || p.depense !== null}
      <div class="dn-entre budget">
        <span class="discret">{p.budget !== null ? 'Budget' : 'Dépensé'} ·
          <strong>{p.depense !== null ? montantVu(p.depense, voir) : ''}{p.depense !== null && p.budget !== null ? ' sur ' : ''}{p.budget !== null ? montantVu(p.budget, voir) : ''}</strong>
        </span>
        <Oeil bind:voir montrer="Afficher" masquer="Masquer" />
      </div>
    {/if}
    <div class="dn-liens"><a class="lien" href={`/donner/projet/${id}/modifier`}>Modifier le projet</a></div>
  {/if}
</Coque>

<style>
  .compteur { margin-top: 14px; }
  .compteur .dn-entre { margin-bottom: 10px; }
  .nombre { font-size: 26px; }
  .nombre small { font-size: 17px; color: var(--gris); }
  .budget { margin-top: 8px; }
  strong { color: var(--encre); }
  .lien:disabled { opacity: 0.35; }
</style>
