<script lang="ts">
  // Le premier lancement, en cinq pas. Les réponses sont gardées sur l'appareil jusqu'à la fin.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ecrireDon, ecrireEnveloppe, ecrireFacture, ecrireObjectif, ecrireReglages, nouveau } from '../depot.ts';
  import { brouillon, vue } from '../etat.svelte.ts';
  import { erreurEtape, preparer, saisieVide, type Saisie } from '../logique/demarrage.ts';
  import DemarragePaie from './DemarragePaie.svelte';
  import DemarrageFactures from './DemarrageFactures.svelte';
  import DemarrageObjectifs from './DemarrageObjectifs.svelte';
  import DemarrageVivre from './DemarrageVivre.svelte';

  const CLE = 'luther-life:finances:demarrage';
  function reprendre(): Saisie {
    const vide = saisieVide(vue.jour, nouveau);
    try { return { ...vide, ...JSON.parse(localStorage.getItem(CLE) ?? '{}') }; } catch { return vide; }
  }
  let saisie = $state<Saisie>(reprendre());
  $effect(() => {
    try { localStorage.setItem(CLE, JSON.stringify(saisie)); } catch { /* stockage indisponible */ }
  });

  const TITRES = ['Ta paie.', 'Donner d’abord.', 'Tes factures.', 'Où tu vas.', 'De quoi vivre.'];
  let erreur = $state('');
  let factures = $state<DemarrageFactures>();
  const etape = $derived(saisie.etape);
  const plan = $derived(preparer($state.snapshot(saisie) as Saisie, vue.jour));
  const vide = $derived((etape === 2 && !plan.factures.length) || (etape === 3 && !plan.objectifs.length));

  function aller(n: number) {
    erreur = '';
    saisie.etape = n;
    document.querySelector('.defile')?.scrollTo({ top: 0 });
  }
  function continuer() {
    // Une facture tapée mais pas encore ajoutée l'est d'office.
    if (etape === 2 && factures && !factures.ajouter()) return;
    erreur = erreurEtape(saisie, etape);
    if (erreur) return;
    if (etape < 4) aller(etape + 1);
    else terminer();
  }
  function terminer() {
    const p = preparer($state.snapshot(saisie) as Saisie, vue.jour);
    p.factures.forEach(ecrireFacture);
    p.objectifs.forEach(ecrireObjectif);
    p.enveloppes.forEach(ecrireEnveloppe);
    p.dons.forEach(ecrireDon);
    ecrireReglages(p.reglages); // en dernier : c'est lui qui fait passer à l'accueil.
    try { localStorage.removeItem(CLE); } catch { /* rien à effacer */ }
    if (!p.entamee) routeur.aller('/finances/paie');
  }
  const noter = () => { brouillon.cents = 0; brouillon.env = null; routeur.aller('/finances/noter'); };
</script>

<Coque titre={TITRES[etape]} surtitre={`Pas ${etape + 1} sur 5`}
  secondaire={etape ? { label: 'Retour', onclick: () => aller(etape - 1) } : { label: 'Noter', onclick: noter }}
  action={{ label: etape === 4 ? 'Terminer' : vide ? 'Passer' : 'Continuer', onclick: continuer }}>
  {#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
  {#if etape <= 1}
    <DemarragePaie bind:saisie {plan} {etape} />
  {:else if etape === 2}
    <DemarrageFactures bind:this={factures} bind:saisie {plan} />
  {:else if etape === 3}
    <DemarrageObjectifs bind:saisie {plan} />
  {:else}
    <DemarrageVivre bind:saisie {plan} />
  {/if}
</Coque>
