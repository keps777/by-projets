<script lang="ts">
  // Créer, corriger ou supprimer un objectif.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Montant from '../composants/Montant.svelte';
  import Supprimer from '../composants/Supprimer.svelte';
  import { ecrireObjectif, nouveau, supprimerObjectif } from '../depot.ts';
  import { vue } from '../etat.svelte.ts';
  import { champ, libelleSur, lireMontant, REFUS_NUMERO } from '../logique/argent.ts';
  import type { Genre } from '../logique/types.ts';

  let { id = '', genre: demande = '' }: { id?: string; genre?: string } = $props();
  const GENRES: [Genre, string][] = [['maison', 'Maison'], ['mariage', 'Mariage'], ['urgence', 'Urgence'], ['autre', 'Autre']];
  const NOMS: Record<Genre, string> = { maison: 'Maison', mariage: 'Mariage', urgence: 'Fonds d’urgence', autre: '' };
  // Valeurs de départ, lues une fois (la page est recréée quand l'adresse change).
  const depart = () => ({ existant: vue.tout.objectifs.find((o) => o.id === id), genre: (GENRES.find(([g]) => g === demande)?.[0] ?? 'autre') as Genre });
  const { existant, genre: genreDemande } = depart();
  let genre = $state<Genre>(existant?.genre ?? genreDemande);
  let nom = $state(existant?.nom ?? NOMS[genreDemande]);
  let cible = $state(champ(existant?.cible ?? 0));
  let echeance = $state(existant?.echeance ?? '2028-06');
  let deja = $state(champ(existant?.deja ?? 0));
  let parPaie = $state(champ(existant?.parPaie ?? 0));
  let erreur = $state('');

  function garder() {
    const c = lireMontant(cible), d = deja.trim() ? lireMontant(deja) : 0, p = parPaie.trim() ? lireMontant(parPaie) : null;
    if (!nom.trim()) erreur = 'Donne un nom à l’objectif.';
    else if (!libelleSur(nom)) erreur = REFUS_NUMERO;
    else if (!c) erreur = 'Écris le montant visé.';
    else if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(echeance)) erreur = 'Choisis le mois visé.';
    else if (d === null || (parPaie.trim() && p === null)) erreur = 'Vérifie les montants.';
    else {
      const oid = existant?.id ?? nouveau();
      ecrireObjectif({ id: oid, nom: nom.trim(), genre, cible: c, echeance, deja: d, parPaie: p || null, postes: ($state.snapshot(existant?.postes) ?? []), ordre: existant?.ordre ?? Date.now() });
      routeur.aller(`/finances/objectif/${oid}`, true);
    }
  }
</script>

<Coque titre={existant ? 'Modifier' : 'Nouvel objectif'} surtitre="Projets" retour="/finances/projets"
  action={{ label: existant ? 'Enregistrer' : 'Créer l’objectif', onclick: garder }}>
  <div class="choix" role="group" aria-label="Genre">
    {#each GENRES as [g, n] (g)}<button type="button" class="puce" aria-pressed={genre === g} onclick={() => (genre = g)}>{n}</button>{/each}
  </div>
  <label class="bloc"><span>Nom</span><input class="champ" bind:value={nom} maxlength="40" /></label>
  <Montant libelle="Montant visé" bind:valeur={cible} />
  <label class="bloc"><span>Pour quand</span><input class="champ" type="month" bind:value={echeance} /></label>
  <Montant libelle="Déjà mis de côté" bind:valeur={deja} />
  <Montant libelle="Par paie (vide : calculé d’après la date)" bind:valeur={parPaie} indice="calculé" />
  {#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
  {#if existant}
    <Supprimer libelle="Supprimer l’objectif et son historique" onconfirme={() => { supprimerObjectif(existant.id); routeur.aller('/finances/projets', true); }} />
  {/if}
</Coque>
