<script lang="ts">
  // Une personne : prénom, étape, prochain pas. Rien d'autre (spec §43).
  import Volet from '../../../ui/Volet.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ajouterPersonne, modifierPersonne, supprimerPersonne } from '../depot.ts';
  import { ETAPES, LISTE_ETAPES, type Etape, type Personne, type Rencontre } from '../modele.ts';
  import { tenues } from '../logique.ts';
  import Supprimer from './Supprimer.svelte';

  let { personne, rencontres, rappel = false, onrappeler, onfermer }: {
    /** null : ajouter quelqu'un. */ personne: Personne | null; rencontres: Rencontre[];
    /** À rappeler après une absence. */ rappel?: boolean; onrappeler: (p: Personne) => void; onfermer: () => void;
  } = $props();

  const de = (() => personne)();
  let prenom = $state(de?.prenom ?? '');
  let etape = $state<Etape>(de?.etape ?? 'invite');
  let pas = $state(de?.pas ?? '');
  const dernieres = $derived(tenues(rencontres).slice(-6));
  const venues = $derived(personne ? dernieres.filter((r) => r.presents.includes(personne.id)).length : 0);

  function garder(e: SubmitEvent) {
    e.preventDefault();
    if (!prenom.trim()) return;
    if (personne) modifierPersonne(personne.id, { prenom: prenom.trim(), etape, pas: pas.trim() });
    else ajouterPersonne({ prenom, etape, pas });
    onfermer();
  }
</script>

<Volet ouvert {onfermer} label={personne ? personne.prenom : 'Ajouter quelqu’un'}>
  <form class="forme" onsubmit={garder}>
    <h2>{personne ? personne.prenom : 'Quelqu’un'}</h2>
    {#if rappel && personne}
      <div class="deux">
        <button type="button" class="contour" onclick={() => onrappeler(personne)}>Lui écrire</button>
        <button type="button" class="contour" onclick={() => { modifierPersonne(personne.id, { rappele: aujourdhui() }); onfermer(); }}>J’ai pris des nouvelles</button>
      </div>
    {/if}
    <label>Prénom<input class="champ" bind:value={prenom} maxlength="30" autocomplete="off" /></label>
    <div class="puces" role="group" aria-label="Étape">
      {#each LISTE_ETAPES as e (e)}<button type="button" class="puce" aria-pressed={etape === e} onclick={() => (etape = e)}>{ETAPES[e]}</button>{/each}
    </div>
    <label>Prochain pas<input class="champ" bind:value={pas} maxlength="80" placeholder="L’inviter à manger" /></label>
    <p class="rappel">Prénom, étape, prochain pas. Rien de sensible : ni santé, ni argent, ni vie privée.</p>
    {#if personne && dernieres.length}<p class="rappel">Là à {venues} des {dernieres.length === 1 ? 'dernière rencontre' : `${dernieres.length} dernières rencontres`}.</p>{/if}
    <button type="submit" class="valider" disabled={!prenom.trim()}>{personne ? 'Enregistrer' : 'Ajouter'}</button>
    {#if personne}<Supprimer texte="Supprimer {personne.prenom}" onconfirme={() => { supprimerPersonne(personne.id); onfermer(); }} />{/if}
  </form>
</Volet>
