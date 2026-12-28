<script lang="ts">
  // Aujourd'hui : ce soir, avec qui, et ce qu'on porte.
  import Coque from '../../commun/Coque.svelte';
  import Ronde from '../composants/Ronde.svelte';
  import FeuillePersonne from '../composants/FeuillePersonne.svelte';
  import FeuilleSujet from '../composants/FeuilleSujet.svelte';
  import FeuillePreparer from '../composants/FeuillePreparer.svelte';
  import { horloge, maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { personnes, projets, sujets } from '../magasin.svelte.ts';
  import { amen, ui } from '../direct.svelte.ts';
  import { aPorter, ceSoir, lettreSujet, liste, repere } from '../logique.ts';
  import { jourCourant, jourEnLettres, heureLue } from '../projets.ts';
  import { minuteur, secondes } from '../tours.ts';
  import { onglets } from '../onglets.ts';

  const local = $derived(maintenantLocal());
  const jour = $derived(local.jour);
  const gens = $derived(personnes());
  const attendus = $derived(ceSoir(gens, jour));
  const ids = $derived(attendus.map((p) => p.id));
  const portes = $derived(aPorter(sujets(), ids, jour));
  const chemins = $derived(projets().flatMap((p) => (p.type === 'jours' && p.faits.length < p.jours && !p.faits.includes(jour) ? [p] : [])));
  const nom = (id: string) => gens.find((p) => p.id === id)?.nom ?? '';
  const soir = $derived(local.minutes >= 17 * 60);
  const titre = $derived(attendus.length ? `${soir ? 'Ce soir' : 'Aujourd’hui'}, avec ${liste(attendus.map((p) => p.nom))}` : 'Prier ensemble.');
  const n = $derived(portes.length + chemins.length);
  const places = $derived(Math.max(1, 3 - Math.min(1, chemins.length)));
  const lignesSujets = $derived(portes.slice(0, places));
  const lignesChemins = $derived(chemins.slice(0, 3 - lignesSujets.length));
  const vide = $derived(!gens.length && !sujets().length && !projets().length);

  const preparer = () => { ui.preparer = { avec: ids }; };
  const action = $derived(ui.direct
    ? { label: `Reprendre la prière · ${minuteur(secondes(ui.direct, horloge.maintenant))}`, onclick: () => routeur.aller('/ensemble/direct') }
    : { label: 'Prier maintenant', onclick: preparer });
  const secondaire = $derived(ui.direct ? { label: 'Terminer', onclick: amen } : null);
  let personne = $state<string | null>(null), sujet = $state<string | null>(null);
</script>

<Coque {titre} surtitre={`${jourEnLettres(jour)} · ${heureLue(local.minutes)}`} {action} {secondaire} onglets={onglets('aujourdhui')}>
  <Ronde personnes={gens} {n} legende={`sujet${n > 1 ? 's' : ''} ${soir ? 'ce soir' : 'à porter'}`} attendues={ids} liees={portes.flatMap((s) => s.pour)}
    prier={() => (ui.direct ? routeur.aller('/ensemble/direct') : preparer())} ajouter={() => (personne = 'nouveau')} />

  {#if vide}
    <div class="carte pile accueil">
      <p class="sf grand">Là où deux ou trois.</p>
      <p class="petit">Ajoute la personne avec qui tu pries, puis ce que vous portez. Rien n’est partagé en ligne : tout reste dans ton compte.</p>
    </div>
  {:else}
    <div class="pile lignes">
      {#each lignesSujets as s (s.id)}
        <button type="button" class="carte rangee" onclick={() => (sujet = s.id)}>
          <span class="pastille" aria-hidden="true">{lettreSujet(s.texte, nom(s.pour[0]))}</span>
          <span class="corps"><strong>{s.texte}</strong><span class="petit">{s.detail || (s.pour.length ? `Pour ${liste(s.pour.map(nom))}` : 'À porter')}</span></span>
          <span class="droite">{repere(s, jour)}</span>
        </button>
      {/each}
      {#each lignesChemins as p (p.id)}
        <a class="carte rangee" href="/ensemble/projet/{p.id}">
          <span class="pastille" aria-hidden="true">{p.jours}</span>
          <span class="corps"><strong>{p.nom}</strong><span class="petit">{p.groupe ? `Avec ${p.groupe}` : p.avec.length ? `Avec ${liste(p.avec.map(nom))}` : `${p.jours} jours de prière`}</span></span>
          <span class="droite">J {jourCourant(p, jour)}</span>
        </a>
      {/each}
      {#if !lignesSujets.length && !lignesChemins.length}<p class="petit centre">{sujets().some((s) => !s.exauce) ? 'Tout a été porté aujourd’hui.' : 'Aucun sujet pour l’instant.'}</p>{/if}
    </div>
  {/if}

  <div class="liens pousse">
    <a class="lien" href="/ensemble/porte">Tout ce qu’on porte</a>
    <button type="button" class="lien" onclick={() => (sujet = 'nouveau')}>+ Un sujet</button>
    <button type="button" class="lien" onclick={() => (personne = 'nouveau')}>+ Quelqu’un</button>
  </div>

  <FeuillePersonne id={personne} fermer={() => (personne = null)} />
  <FeuilleSujet id={sujet} fermer={() => (sujet = null)} />
  <FeuillePreparer />
</Coque>

<style>
  .lignes { margin-top: 6px; }
  .accueil { margin-top: 14px; gap: 6px; }
  p { margin: 0; }
  .grand { font-size: 24px; }
  .liens { padding-top: 10px; }
  .liens button { color: var(--encre); }
  .liens .lien { font-size: 14px; }
</style>
