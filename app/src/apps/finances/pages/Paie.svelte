<script lang="ts">
  // Le jour de paie, en une confirmation : le montant reçu, le partage expliqué, ce qu'il reste à faire.
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import AFaire from '../composants/AFaire.svelte';
  import AjusterPaie from '../composants/AjusterPaie.svelte';
  import Flux from '../composants/Flux.svelte';
  import Montant from '../composants/Montant.svelte';
  import Partage from '../composants/Partage.svelte';
  import { validerPaie } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { champ, dollars, lireMontant } from '../logique/argent.ts';
  import { depensesEntre } from '../logique/budget.ts';
  import { dateLongue, jourEtDate } from '../logique/dates.ts';
  import { chargesDe, echeances, reserveAvant } from '../logique/factures.ts';
  import { arriveeEnAvance } from '../logique/paie.ts';
  import { parts, proposer } from '../logique/repartition.ts';
  import type { Paie } from '../logique/types.ts';
  import { onglets } from '../onglets.ts';

  type Quand = 'precedente' | 'courante' | 'suivante';
  const t = $derived(vue.tout);
  // Installé entre deux paies : la première à préparer est la suivante.
  let choisie = $state<Quand | null>(null);
  const quand = $derived(choisie ?? (vue.entamee ? 'suivante' : 'courante'));
  const precedente = $derived(ajouterJours(vue.periode.debut, -14));
  const jour = $derived(quand === 'precedente' ? precedente : quand === 'suivante' ? vue.periode.suivante : vue.periode.debut);
  const enregistree = $derived(t.paies.get(jour));
  const confirmee = $derived(!!enregistree?.validee);
  // La prochaine paie n'est qu'un aperçu, sauf si elle est arrivée en avance.
  const enAvance = $derived(quand === 'suivante' && (confirmee || arriveeEnAvance(vue.jour, vue.periode.suivante)));
  const apercu = $derived(quand === 'suivante' && !enAvance);

  let recu = $state<string | null>(null);
  let ajuster = $state(false);
  let ajustee = $state<Paie | null>(null);

  const montant = $derived(recu === null ? enregistree?.validee ? enregistree.montant : t.reglages?.paie ?? 0 : lireMontant(recu) ?? 0);
  const calculee = $derived(vue.plan ? proposer(jour, vue.plan, montant) : null);
  const depart = $derived(confirmee && montant === enregistree!.montant ? enregistree! : calculee);
  const paie = $derived(ajustee ?? depart);
  const p = $derived(paie ? parts(paie) : null);
  const factures = $derived(echeances(t.factures, jour, ajouterJours(jour, 13)));
  const reserve = $derived(vue.plan ? reserveAvant(vue.plan.reglages, t.factures, t.paies, jour) : 0);
  const part = $derived(chargesDe(true, t.factures, reserve, jour, ajouterJours(jour, 13)).part);
  // Une facture ou un objectif ajouté après la confirmation : proposer de recalculer.
  const perimee = $derived(confirmee && !!calculee && !ajustee && (calculee.charges !== enregistree!.charges || Object.keys(calculee.objectifs).some((k) => !(k in enregistree!.objectifs))));
  const changee = $derived(!confirmee || ajustee !== null || montant !== enregistree?.montant);
  const oubliee = $derived(!t.paies.get(precedente)?.validee && !(t.reglages?.depart && t.reglages.depart.paie >= precedente) && depensesEntre(t.depenses, precedente, ajouterJours(precedente, 13)).length > 0);
  const aPointer = $derived(!t.paies.get(precedente)?.close && (t.paies.get(precedente)?.validee || depensesEntre(t.depenses, precedente, ajouterJours(precedente, 13)).length > 0));

  function choisir(q: Quand) { choisie = q; ajuster = false; ajustee = null; recu = null; }
  function recevoir(x: Paie) { if (JSON.stringify(x) !== JSON.stringify(depart)) ajustee = x; }
  function changer(x: Paie) { ajuster = false; ajustee = x; }
  function confirmer() {
    if (!paie || !p || p.reste < 0 || !paie.montant) return;
    validerPaie({ ...$state.snapshot(paie) as Paie, jour });
    ajustee = null; ajuster = false; recu = null;
    dire('Paie répartie');
    document.querySelector('.defile')?.scrollTo({ top: 0 });
  }
</script>

{#if !t.reglages || !paie || !p}
  <Coque titre="Ma paie" retour="/finances" onglets={onglets('jour')}>
    <p class="vide">Il faut d’abord la date et le montant de ta paie.</p>
    <a class="carte ligne" href="/finances"><span class="grand"><b>Commencer</b></span><span aria-hidden="true">›</span></a>
  </Coque>
{:else}
  <Coque titre={dollars(paie.montant)} surtitre={jourEtDate(jour)} retour="/finances" onglets={onglets('jour')}
    action={apercu ? null : changee
      ? { label: confirmee ? 'Confirmer les changements' : 'Confirmer ma paie', onclick: confirmer, desactive: p.reste < 0 || !paie.montant }
      : { label: 'Terminé', onclick: () => routeur.retour('/finances') }}>
    <div class="choix">
      {#if oubliee}<button type="button" class="puce" aria-pressed={quand === 'precedente'} onclick={() => choisir('precedente')}>Oubliée : {dateLongue(precedente)}</button>{/if}
      <button type="button" class="puce" aria-pressed={quand === 'courante'} onclick={() => choisir('courante')}>Paie du {dateLongue(vue.periode.debut)}</button>
      <button type="button" class="puce" aria-pressed={quand === 'suivante'} onclick={() => choisir('suivante')}>Prochaine</button>
    </div>
    {#if quand === 'courante' && vue.entamee}<p class="vide">Cette période était déjà entamée à l’installation : la première paie à confirmer est celle du {dateLongue(vue.periode.suivante)}.</p>{/if}

    {#if enAvance && !confirmee}<p class="vide">Arrivée en avance ? Tu peux la confirmer : elle reste datée du {dateLongue(jour)}.</p>{/if}

    {#if confirmee && !changee}
      <AFaire {paie} />
    {:else if !apercu}
      <Montant libelle="Montant reçu" valeur={recu ?? champ(montant)} onsaisie={(v) => { recu = v; ajustee = null; ajuster = false; }} />
    {:else}
      <p class="vide">Un aperçu : tu la confirmeras le jour venu, ou jusqu’à 4 jours avant si elle arrive en avance.</p>
    {/if}

    <Partage {paie} parts={p} {factures} {reserve} {part} lisser={t.reglages.lisser !== false} enveloppes={t.enveloppes} objectifs={t.objectifs}
      onchange={apercu ? null : changer} />

    {#if !apercu}
      {#if perimee}<button type="button" class="puce" onclick={() => changer(calculee!)}>Recalculer avec mes factures et objectifs</button>{/if}
      <button type="button" class="puce" aria-expanded={ajuster} onclick={() => (ajuster = !ajuster)}>{ajuster ? 'Fermer les montants' : 'Ajuster les montants'}</button>
    {/if}
    {#if ajuster && depart}
      {#key jour}<div class="ajuster"><AjusterPaie depart={ajustee ?? depart} onchange={recevoir} /></div>{/key}
    {/if}

    <div class="flux"><Flux parts={p} details={['dîme, offrandes', 'mis de côté', 'à garder', 'à dépenser']} /></div>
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
  .flux { margin-top: 20px; }
  .liens { font-size: 14px; color: var(--gris); }
</style>
