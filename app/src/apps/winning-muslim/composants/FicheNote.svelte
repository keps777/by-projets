<script lang="ts">
  // Noter une rencontre, ou écrire une note. La note n'est reliée à aucun prénom ; seul le prochain pas va sur l'ami.
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { amis, avancer, ecrireNote, supprimerNote } from '../depot.ts';
  import { ecran } from '../etat.svelte.ts';
  import { QUESTIONS } from '../contenu/questions.ts';
  import type { NoteFiche, QuestionId } from '../modele.ts';

  let { note, rencontre = false, amiId = '', question, fermer }: { note?: NoteFiche; rencontre?: boolean; amiId?: string; question?: QuestionId; fermer: () => void } = $props();
  // svelte-ignore state_referenced_locally
  const n = note;
  // svelte-ignore state_referenced_locally
  let choisi = $state(amiId);
  // svelte-ignore state_referenced_locally
  let q = $state<NoteFiche['question']>(n ? n.question : question ?? null);
  let texte = $state(n?.texte ?? '');
  let fait = $state(true);
  let pas = $state('');
  let jour = $state('');
  let heure = $state('');
  let sur = $state(false);

  const lui = $derived(amis().find((a) => a.id === choisi));
  const vide = $derived(!rencontre && !texte.trim() && !q);

  function enregistrer(e: SubmitEvent): void {
    e.preventDefault();
    if (vide) return;
    ecrireNote({ jour: n?.jour ?? aujourdhui(), question: q, texte, rencontre: n?.rencontre ?? rencontre }, n?.id);
    if (rencontre && lui && (pas.trim() || (fait && lui.pas))) {
      // Sans nouveau pas, l'ancien (s'il est fait) laisse la place libre.
      avancer(lui.id, { pas, jour: pas.trim() ? jour || null : null, heure: pas.trim() && jour ? heure : '' }, aujourdhui(), fait);
    }
    if (rencontre) dire('Rencontre notée.');
    fermer();
  }
</script>

<form onsubmit={enregistrer}>
  {#if rencontre && amis().length}
    <p class="rubrique">Avec qui ?</p>
    <div class="puces">
      {#each amis() as a (a.id)}
        <button type="button" class="puce" aria-pressed={choisi === a.id} onclick={() => { choisi = choisi === a.id ? '' : a.id; }}>{ecran.nom(a)}</button>
      {/each}
    </div>
  {/if}
  <p class="rubrique">La question posée</p>
  <div class="puces">
    {#each QUESTIONS as x (x.id)}
      <button type="button" class="puce" aria-pressed={q === x.id} onclick={() => { q = q === x.id ? null : x.id; }}>{x.court}</button>
    {/each}
    <button type="button" class="puce" aria-pressed={q === 'autre'} onclick={() => { q = q === 'autre' ? null : 'autre'; }}>Autre</button>
  </div>
  <label>Ce que tu retiens<textarea class="champ" rows="3" bind:value={texte} maxlength="600" placeholder="Sans nom de famille ni détail qui désigne la personne"></textarea></label>
  {#if rencontre && lui}
    {#if lui.pas}<label class="coche"><input type="checkbox" bind:checked={fait} /> Ce pas est fait : {ecran.texte(lui.pas)}</label>{/if}
    <label>Prochain pas<input class="champ" bind:value={pas} maxlength="80" autocomplete="off" /></label>
    <div class="duo">
      <label>Jour<input class="champ" type="date" bind:value={jour} /></label>
      <label>Heure<input class="champ" type="time" bind:value={heure} /></label>
    </div>
  {/if}
  <button type="submit" class="noir" disabled={vide}>Enregistrer</button>
</form>
{#if n}
  <button type="button" class="lien gris" onclick={() => { if (!sur) { sur = true; return; } supprimerNote(n.id); fermer(); }}>{sur ? 'Confirmer la suppression' : 'Supprimer la note'}</button>
{/if}

<style>
  p { margin: 0; }
  .duo { display: flex; gap: 10px; }
  .duo label { flex: 1; min-width: 0; }
  form :global(label.coche) { flex-direction: row; align-items: center; gap: 10px; color: var(--encre); font-size: 15px; min-height: 44px; }
  .coche input { width: 22px; height: 22px; accent-color: var(--encre); }
</style>
