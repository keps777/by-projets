<script lang="ts">
  // Ajouter ou corriger une fiche. Aucun champ pour un numéro, aucune photo (spec §28.1).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { jourLong } from '../dates.ts';
  import { corriger, creer, papier } from '../depot.ts';
  import { REFUS, ressembleAUnNumero } from '../garde.ts';
  import { dateALancer } from '../logique.ts';
  import { DELAIS, TYPES, type CodeType } from '../modele.ts';

  let { id = '' }: { id?: string } = $props();
  // Lu une fois à l'ouverture : la saisie en cours ne doit pas être écrasée par la synchronisation.
  // svelte-ignore state_referenced_locally
  const deja = id ? papier(id) : null;

  let type = $state<CodeType>(deja?.type ?? 'passeport');
  let nom = $state(deja?.nom ?? TYPES.passeport.nom);
  let titulaire = $state(deja?.titulaire ?? '');
  let echeance = $state(deja?.echeance ?? '');
  let sans = $state(deja ? !deja.echeance : false);
  let original = $state(deja?.original ?? '');
  let delaiMois = $state(deja?.delaiMois ?? 3);
  let erreur = $state('');

  const nomsDeTypes = new Set(Object.values(TYPES).map((t) => t.nom));
  function choisirType(): void {
    if (!nom.trim() || nomsDeTypes.has(nom)) nom = type === 'autre' ? '' : TYPES[type].nom;
  }

  function garder(ev?: SubmitEvent): void {
    ev?.preventDefault();
    if (!nom.trim()) { erreur = 'Donne un nom à ce papier.'; return; }
    if (!sans && !echeance) { erreur = 'Indique la date d’échéance, ou coche « Sans échéance ».'; return; }
    if ([nom, titulaire, original].some(ressembleAUnNumero)) { erreur = REFUS; return; }
    const saisie = { type, nom, titulaire, echeance: sans ? null : echeance, original, delaiMois };
    if (deja) { corriger(id, saisie); routeur.retour(`/papiers/papier/${id}`); }
    else routeur.aller(`/papiers/papier/${creer(saisie)}`, true);
  }
</script>

<Coque titre={deja ? 'Corriger.' : 'Un papier à ranger.'} surtitre="Mes papiers" retour={deja ? `/papiers/papier/${id}` : '/papiers'}
  action={id && !deja ? null : { label: deja ? 'Garder les changements' : 'Ranger ce papier', onclick: () => garder() }}>
  {#if id && !deja}
    <p class="discret">Ce papier n’existe plus.</p>
  {:else}
    <form class="champs" onsubmit={garder}>
      <label>Type
        <select class="champ" bind:value={type} onchange={choisirType}>
          {#each Object.entries(TYPES) as [code, t] (code)}<option value={code}>{t.nom}</option>{/each}
        </select>
      </label>
      <label>Nom<input class="champ" bind:value={nom} autocomplete="off" /></label>
      <label>Titulaire (facultatif)<input class="champ" bind:value={titulaire} autocomplete="off" placeholder="Moi, ou un proche" /></label>
      <label class="coche"><input type="checkbox" bind:checked={sans} />Sans échéance</label>
      {#if !sans}
        <label>Expire le<input class="champ" type="date" bind:value={echeance} /></label>
        <div role="group" aria-label="Lancer le renouvellement">
          <p class="discret question">Lancer le renouvellement combien de mois avant ?</p>
          <div class="puces">
            {#each DELAIS as m (m)}<button type="button" class="puce" aria-pressed={delaiMois === m} onclick={() => (delaiMois = m)}>{m} mois</button>{/each}
          </div>
          {#if echeance}<p class="discret question">À lancer le {jourLong(dateALancer({ echeance, delaiMois })!)}.</p>{/if}
        </div>
      {/if}
      <label>Où est l’original ? (facultatif)<input class="champ" bind:value={original} autocomplete="off" placeholder="Classeur bleu, tiroir du bureau…" /></label>
      {#if erreur}<p class="erreur" role="alert">{erreur}</p>{/if}
      <p class="discret">Aucun numéro de document ici : ils restent sur l’original.</p>
      <button type="submit" hidden>Garder</button>
    </form>
  {/if}
</Coque>

<style>
  .question { margin: 0 0 8px; }
  .puces + .question { margin: 8px 0 0; }
</style>
