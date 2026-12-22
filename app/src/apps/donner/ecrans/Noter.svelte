<script lang="ts">
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import ChoixPersonne from '../composants/ChoixPersonne.svelte';
  import Picto from '../composants/Picto.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { dateLongue } from '../dates.ts';
  import { ecrireGeste, entree, geste, nouveau, personne, supprimerGeste } from '../depot.ts';
  import { champMontant, lireMontant } from '../montant.ts';
  import { TYPES, typeDe, type TypeGeste } from '../modele.ts';

  let { id = '' }: { id?: string } = $props();

  // Lu une seule fois, à l'ouverture.
  const q = routeur.params;
  const ancien = (() => (id ? geste(id) : null))();
  const source = entree(q.get('note') ?? ancien?.note ?? '');
  const prevu = q.get('prevu') === '1';
  const auj = aujourdhui();
  const PREREGLES = [1000, 2000, 4000];

  let pour = $state(ancien?.pour ?? (q.get('pour') || source?.pour || null));
  let quoi = $state<TypeGeste>(ancien?.quoi ?? 'repas');
  let fait = $state(ancien ? ancien.fait : !prevu);
  let jour = $state(ancien?.jour ?? (prevu ? ajouterJours(auj, 1) : auj));
  let precision = $state(ancien?.precision ?? '');
  const debut = ancien?.cents ?? null;
  let cents = $state<number | null>(debut);
  let autre = $state(debut !== null && !PREREGLES.includes(debut));
  let saisie = $state(champMontant(debut));
  // Un montant déjà noté reste masqué tant qu'on ne demande pas à le voir.
  let masque = $state(debut !== null);

  const qui = $derived(personne(pour));
  const montant = $derived(autre ? lireMontant(saisie) : cents);
  const complet = $derived((!!qui || (!!ancien && ancien.pour === null)) && !!jour && !(fait && jour > auj) && !(autre && saisie.trim() && montant === null));

  function choisirMontant(c: number | null) { cents = c; autre = false; saisie = ''; }

  function enregistrer(marquerFait = false) {
    if (!complet) return;
    const g = ecrireGeste({
      id: ancien?.id ?? nouveau(), pour, quoi, jour: marquerFait ? auj : jour, fait: marquerFait || fait, cents: montant,
      precision: precision.trim(), note: source?.id ?? null
    });
    if (g.fait && !ancien?.fait) routeur.aller(`/donner/seme/${g.id}`, true);
    else routeur.retour('/donner');
  }

  function effacer() {
    if (ancien) supprimerGeste(ancien.id);
    routeur.retour('/donner');
  }

  const enAttente = !!ancien && !ancien.fait;
  const action = $derived(
    enAttente ? { label: 'C’est fait', onclick: () => enregistrer(true), desactive: !complet }
    : { label: ancien ? 'Enregistrer' : fait ? 'Semer ce geste' : 'Préparer ce geste', onclick: () => enregistrer(), desactive: !complet });
  const secondaire = $derived(enAttente ? { label: 'Enregistrer', onclick: () => enregistrer(), desactive: !complet } : null);
  const surtitre = $derived(`${ancien ? 'Geste' : fait ? 'Noter un don' : 'Préparer un don'} · ${jour === auj ? 'aujourd’hui' : jour ? dateLongue(jour) : ''}`);
</script>

<div class="dn-sans-titre">
  <Coque titre="Noter un don" {surtitre} retour="/donner" {action} {secondaire}>
    <h1 class="dn-grand" aria-live="polite">{typeDe(quoi).phrase}<br /><span>pour</span> {qui?.prenom ?? '…'}</h1>
    {#if source}<p class="discret">«&nbsp;{source.texte}&nbsp;»</p>{/if}

    <h2 class="rubrique dn-section">Pour qui</h2>
    <ChoixPersonne bind:choix={pour} />

    <h2 class="rubrique dn-section">Quoi</h2>
    <div class="grille">
      {#each TYPES as t (t.id)}
        <button type="button" class="dn-tuile" aria-pressed={quoi === t.id} onclick={() => (quoi = t.id)}>
          <Picto nom={t.id} taille={36} trait={1.4} /><span>{t.nom}</span>
        </button>
      {/each}
    </div>

    <div class="dn-entre dn-section">
      <h2 class="rubrique">Montant, si tu veux</h2>
      <span class="seul"><Picto nom="oeil" taille={16} />Visible par toi seul</span>
    </div>
    {#if masque}
      <button type="button" class="dn-carte" onclick={() => (masque = false)}>•••• $ · Voir ou changer le montant</button>
    {:else}
      <div class="dn-choix montants">
        <button type="button" aria-pressed={!autre && cents === null} onclick={() => choisirMontant(null)}>Sans</button>
        {#each PREREGLES as c (c)}
          <button type="button" aria-pressed={!autre && cents === c} onclick={() => choisirMontant(c)}>{c / 100} $</button>
        {/each}
        <button type="button" aria-pressed={autre} onclick={() => (autre = true)}>Autre</button>
      </div>
      {#if autre}<input class="champ libre" inputmode="decimal" placeholder="Montant en dollars" aria-label="Montant en dollars" bind:value={saisie} />{/if}
    {/if}
    <p class="discret note">Rien n’est payé ici : tu notes seulement.</p>

    <h2 class="rubrique dn-section">Quand</h2>
    <div class="dn-choix">
      <button type="button" aria-pressed={fait} onclick={() => { fait = true; if (jour > auj) jour = auj; }}>C’est donné</button>
      <button type="button" aria-pressed={!fait} onclick={() => { fait = false; if (jour <= auj) jour = ajouterJours(auj, 1); }}>À préparer</button>
    </div>
    <input class="champ libre" type="date" aria-label="Date" bind:value={jour} max={fait ? auj : undefined} />
    <input class="champ libre" placeholder="Préciser (facultatif) : déneiger l’entrée…" aria-label="Précision" maxlength="60" bind:value={precision} />

    {#if ancien}<Supprimer libelle="Supprimer ce geste" confirmer={effacer} />{/if}
  </Coque>
</div>

<style>
  .grille { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; }
  .dn-tuile { height: 104px; border-radius: 16px; border: 1px solid var(--trait); background: var(--carte-papier); color: var(--encre); display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 10px; font-size: 14px; font-weight: 600; }
  .seul { display: flex; align-items: center; gap: 6px; font-size: 12px; color: var(--gris); }
  h2 { margin: 0; }
  .dn-entre { margin-bottom: 12px; }
  .montants { gap: 6px; }
  .libre { margin-top: 10px; }
  .note { font-size: 12px; margin: 8px 0 0; }
</style>
