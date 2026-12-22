<script lang="ts">
  // Nouveau sujet, ou correction d'un sujet : je demande quoi, pour qui, à quel rythme.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { ajouterPersonne, ajouterSujet, ecrireSujet, personnes, retirerSujet, sujets } from '../magasin.svelte.ts';
  import { RYTHMES, type Rythme } from '../modele.ts';

  /** `id` : « nouveau », l'identifiant d'un sujet, ou null (fermée). */
  let { id, fermer, fait }: { id: string | null; fermer: () => void; fait?: (id: string) => void } = $props();
  let texte = $state(''), qui = $state(''), rythme = $state<Rythme>('jour'), autre = $state<string | null>(null), sur = $state(false);
  const gens = $derived(personnes());

  $effect(() => {
    const cible = id;
    if (!cible) return;
    untrack(() => {
      const s = sujets().find((x) => x.id === cible);
      texte = s?.texte ?? ''; qui = s?.qui ?? ''; rythme = s?.rythme ?? 'jour'; autre = null; sur = false;
    });
  });

  function porter(e: Event) {
    e.preventDefault();
    if (!texte.trim()) return;
    const choisi = autre?.trim() ? ajouterPersonne(autre)!.id : qui || undefined;
    const s = sujets().find((x) => x.id === id);
    if (s) { ecrireSujet({ ...s, texte: texte.trim(), qui: choisi, rythme }); fait?.(s.id); }
    else { const n = ajouterSujet(texte, { qui: choisi, rythme }); if (n) fait?.(n.id); }
    fermer();
  }
</script>

<Volet ouvert={!!id} onfermer={fermer} label={id === 'nouveau' ? 'Nouveau sujet' : 'Modifier le sujet'}>
  <form onsubmit={porter}>
    <h2 class="serif-titre">{id === 'nouveau' ? 'Nouveau sujet' : 'Le sujet'}</h2>
    <input class="ligne-ecrite" aria-label="Je demande" placeholder="Je demande…" enterkeyhint="done" bind:value={texte} />
    <span class="petit">Pour qui ?</span>
    <div class="puces">
      <button type="button" class="puce" aria-pressed={qui === 'moi' && autre === null} onclick={() => { qui = qui === 'moi' ? '' : 'moi'; autre = null; }}>Moi</button>
      {#each gens as p (p.id)}<button type="button" class="puce" aria-pressed={qui === p.id && autre === null} onclick={() => { qui = qui === p.id ? '' : p.id; autre = null; }}>{p.nom}</button>{/each}
      <button type="button" class="puce" aria-pressed={autre !== null} onclick={() => (autre = autre === null ? '' : null)}>+ Autre</button>
    </div>
    {#if autre !== null}<input class="champ" aria-label="Son prénom" placeholder="Son prénom" bind:value={autre} />{/if}
    <span class="petit">Le porter</span>
    <div class="puces">{#each RYTHMES as r (r.id)}<button type="button" class="puce" aria-pressed={rythme === r.id} onclick={() => (rythme = r.id)}>{r.nom}</button>{/each}</div>
    <button type="submit" class="noir" disabled={!texte.trim()}>{id === 'nouveau' ? 'Porter ce sujet' : 'Enregistrer'}</button>
    {#if id && id !== 'nouveau'}
      <button type="button" class="lien gris" onclick={() => { if (!sur) { sur = true; return; } retirerSujet(id); fermer(); }}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer ce sujet'}</button>
    {/if}
  </form>
</Volet>

<style>
  form { display: flex; flex-direction: column; gap: 12px; }
  h2 { margin: 0; font-size: 30px; }
</style>
