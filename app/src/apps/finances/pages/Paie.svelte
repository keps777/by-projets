<script lang="ts">
  // Le jour de paie : donner, objectifs, charges, à vivre.
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import AjusterPaie from '../composants/AjusterPaie.svelte';
  import Flux from '../composants/Flux.svelte';
  import { validerPaie } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { dollars } from '../logique/argent.ts';
  import { dateLongue, jourEtDate } from '../logique/dates.ts';
  import { depensesEntre } from '../logique/budget.ts';
  import { echeances } from '../logique/factures.ts';
  import { parts, proposer } from '../logique/repartition.ts';
  import type { Paie } from '../logique/types.ts';
  import { onglets } from '../onglets.ts';

  let prochaine = $state(false);
  let ajuster = $state(false);
  let ajustee = $state<Paie | null>(null);

  const t = $derived(vue.tout);
  const jour = $derived(prochaine ? vue.periode.suivante : vue.periode.debut);
  const enregistree = $derived(t.paies.get(jour));
  // La répartition d'après les réglages d'aujourd'hui (au montant déjà reçu pour une paie validée).
  const calculee = $derived(t.reglages ? proposer(jour, t.reglages, t.enveloppes, t.factures, t.objectifs, t.versements, enregistree?.montant) : null);
  const depart = $derived(enregistree?.validee ? enregistree : calculee);
  const paie = $derived(ajustee ?? depart);
  const p = $derived(paie ? parts(paie) : null);
  const factures = $derived(echeances(t.factures, jour, ajouterJours(jour, 13)).length);
  const precedente = $derived(ajouterJours(vue.periode.debut, -14));
  const aPointer = $derived(!t.paies.get(precedente)?.close && (t.paies.get(precedente)?.validee || depensesEntre(t.depenses, precedente, ajouterJours(precedente, 13)).length > 0));
  const changee = $derived(!enregistree?.validee || ajustee !== null);
  const nb = (n: number, mot: string) => `${n} ${mot}${n > 1 ? 's' : ''}`;

  // Une facture ou un objectif ajouté après la validation : proposer de recalculer.
  const perimee = $derived(!!enregistree?.validee && !!calculee && !ajustee && (calculee.charges !== enregistree.charges || Object.keys(calculee.objectifs).some((k) => !(k in enregistree.objectifs))));
  function choisir(suivante: boolean) { prochaine = suivante; ajuster = false; ajustee = null; }
  function recevoir(x: Paie) { if (JSON.stringify(x) !== JSON.stringify(depart)) ajustee = x; }
  function valider() {
    if (!paie || !p || p.reste < 0) return;
    validerPaie({ ...$state.snapshot(paie) as Paie, jour });
    ajustee = null; ajuster = false;
    dire('Répartition validée');
    routeur.retour('/finances');
  }
</script>

{#if !t.reglages || !paie || !p}
  <Coque titre="Ma paie" retour="/finances" onglets={onglets('jour')}>
    <p class="vide">Il faut d’abord la date et le montant de ta paie.</p>
    <a class="carte ligne" href="/finances/reglages"><span class="grand"><b>Ma paie</b></span><span aria-hidden="true">›</span></a>
  </Coque>
{:else}
  <Coque titre={dollars(paie.montant)} surtitre={jourEtDate(jour)} retour="/finances" onglets={onglets('jour')}
    action={changee ? { label: enregistree?.validee ? 'Revalider ma répartition' : 'Valider ma répartition', onclick: valider, desactive: p.reste < 0 || prochaine } : null}>
    <div class="choix">
      <button type="button" class="puce" aria-pressed={!prochaine} onclick={() => choisir(false)}>Paie du {dateLongue(vue.periode.debut)}</button>
      <button type="button" class="puce" aria-pressed={prochaine} onclick={() => choisir(true)}>Prochaine</button>
    </div>
    <Flux parts={p} details={['dîme, offrandes', nb(Object.values(paie.objectifs).filter(Boolean).length, 'objectif'), nb(factures, 'facture'), nb(t.enveloppes.length, 'enveloppe')]} />
    {#if p.reste < 0}
      <p class="alerte" role="alert">La répartition dépasse la paie de {dollars(-p.reste)}. Ajuste un montant pour valider.</p>
    {:else}
      <p class="vide">Non réparti : {dollars(p.reste)}</p>
    {/if}
    {#if prochaine}
      <p class="vide">Un aperçu : tu la valideras le jour venu.</p>
    {:else}
      {#if enregistree?.validee && !ajustee}<p class="vide">Répartition validée. Les montants des objectifs sont mis de côté.</p>
      {:else}<p class="vide">Valider met de côté {dollars(p.objectifs)} dans tes objectifs.</p>{/if}
      {#if perimee}
        <button type="button" class="puce" onclick={() => { ajuster = false; ajustee = calculee; }}>Recalculer avec mes factures et objectifs</button>
      {/if}
      <button type="button" class="puce" aria-expanded={ajuster} onclick={() => (ajuster = !ajuster)}>{ajuster ? 'Fermer les montants' : 'Ajuster les montants'}</button>
    {/if}
    {#if ajuster && depart}
      <div class="ajuster"><AjusterPaie depart={ajustee ?? depart} onchange={recevoir} /></div>
    {/if}
    <p class="liens">
      <a class="lien gris" href="/finances/reglages">Enveloppes et dîme</a> · <a class="lien gris" href="/finances/factures">Factures</a> · <a class="lien gris" href="/finances/projets">Objectifs</a>
    </p>
    {#if aPointer}
      <a class="carte ligne" href="/finances/point"><span class="grand"><b>Faire le point</b><span class="petit">La paie du {dateLongue(precedente)}, 5 min</span></span><span aria-hidden="true">›</span></a>
    {/if}
  </Coque>
{/if}

<style>
  .ajuster { margin-top: 16px; }
  .liens { font-size: 14px; color: var(--gris); }
</style>
