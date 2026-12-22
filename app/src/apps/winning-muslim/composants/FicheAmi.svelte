<script lang="ts">
  // Un ami : un prénom et le prochain pas, rien d'autre.
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ajouterAmi, modifierAmi, supprimerAmi } from '../depot.ts';
  import { jourCourt } from '../logique.ts';
  import { BASE } from '../etat.svelte.ts';
  import type { AmiFiche } from '../modele.ts';

  let { ami, fermer }: { ami?: AmiFiche; fermer: () => void } = $props();
  // svelte-ignore state_referenced_locally
  const depart = ami;
  let prenom = $state(depart?.prenom ?? '');
  let pas = $state(depart?.pas ?? '');
  let jour = $state(depart?.jour ?? '');
  let heure = $state(depart?.heure ?? '');
  let faits = $state(depart?.faits ?? []);
  let sur = $state(false);

  function enregistrer(e: SubmitEvent): void {
    e.preventDefault();
    if (!prenom.trim()) return;
    const v = { prenom: prenom.trim(), pas: pas.trim(), jour: jour || null, heure: jour ? heure : '' };
    if (depart) modifierAmi(depart.id, { ...v, faits: $state.snapshot(faits) });
    else ajouterAmi(v, aujourdhui());
    fermer();
  }

  function retirer(): void {
    if (!sur) { sur = true; return; }
    supprimerAmi(depart!.id);
    fermer();
    routeur.aller(`${BASE}/projets`, true);
  }
</script>

<form onsubmit={enregistrer}>
  <label>Prénom<input class="champ" bind:value={prenom} maxlength="30" autocomplete="off" /></label>
  <label>Prochain pas<input class="champ" bind:value={pas} maxlength="80" autocomplete="off" placeholder="Prendre un thé" /></label>
  <div class="duo">
    <label>Jour<input class="champ" type="date" bind:value={jour} /></label>
    <label>Heure<input class="champ" type="time" bind:value={heure} /></label>
  </div>
  <p class="discret">Un prénom seulement, pour toi seul. Sa sécurité d’abord : ne parle pas de vos échanges sans son accord.</p>
  <button type="submit" class="noir" disabled={!prenom.trim()}>Enregistrer</button>
</form>

{#if depart}
  {#if faits.length}
    <div class="filets">
      <p class="rubrique">Pas déjà faits</p>
      {#each faits as f, i (i)}
        <div class="rang"><span>{f.pas} <span class="discret">· {jourCourt(f.jour)}</span></span><button type="button" class="lien gris" aria-label={`Retirer le pas : ${f.pas}`} onclick={() => { faits = faits.filter((_, k) => k !== i); modifierAmi(depart.id, { faits: $state.snapshot(faits) }); }}>Retirer</button></div>
      {/each}
    </div>
  {/if}
  <button type="button" class="lien gris" onclick={retirer}>{sur ? 'Confirmer : retirer pour de bon' : 'Retirer de ma table'}</button>
{/if}

<style>
  .duo { display: flex; gap: 10px; }
  .duo label { flex: 1; min-width: 0; }
  p { margin: 0; }
</style>
