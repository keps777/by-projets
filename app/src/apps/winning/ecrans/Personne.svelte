<script lang="ts">
  // Une personne suivie : son chemin. Prénom et prochaine étape, rien d'autre.
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { CHEMIN_PROPOSE, dateCourte, quand } from '../logique.ts';
  import { garderPersonne, marquerFaite, personne, retirerPersonne } from '../depot.ts';
  import { onglets } from '../onglets.ts';
  import Chemin from './Chemin.svelte';

  let { id }: { id: string } = $props();
  const p = $derived(personne(id));
  const etapes = $derived(p ? [
    ...p.faites.map((f) => ({ nom: f.texte, detail: dateCourte(f.jour), etat: 'fait' as const })),
    ...(p.suite ? [{ nom: p.suite.texte, detail: quand(p.suite, aujourdhui()), etat: 'ici' as const, label: `Marquer comme fait : ${p.suite.texte}`, onclick: () => marquerFaite(id) }] : []),
    ...CHEMIN_PROPOSE.filter((c) => p.suite?.texte !== c.texte && !p.faites.some((f) => f.texte === c.texte))
      .map((c) => ({ nom: c.texte, detail: c.quand, etat: 'avenir' as const, label: `Choisir comme prochaine étape : ${c.texte}`, onclick: () => modifier(c.texte) }))
  ] : []);

  let ouvert = $state(false), aRetirer = $state(false);
  let prenom = $state(''), texte = $state(''), jour = $state(''), heure = $state('');
  function modifier(propose?: string) {
    if (!p) return;
    prenom = p.prenom; texte = propose ?? p.suite?.texte ?? ''; jour = propose ? '' : p.suite?.jour ?? ''; heure = propose ? '' : p.suite?.heure ?? '';
    aRetirer = false; ouvert = true;
  }
  function garder() {
    if (!p || !prenom.trim()) return;
    const t = texte.trim() || (jour ? 'Revoir' : '');
    garderPersonne(id, { ...p, prenom, suite: t ? { texte: t, jour: jour || null, heure: heure || null } : null });
    ouvert = false;
  }
  const retirerFaite = (i: number) => p && garderPersonne(id, { ...p, faites: p.faites.filter((_, j) => j !== i) });
  function retirer() { retirerPersonne(id); routeur.aller('/winning/cahier', true); }
</script>

<Coque titre={p?.prenom ?? 'Personne introuvable'} retour="/winning/cahier" onglets={onglets('cahier')}
  action={p ? { label: 'Noter notre rencontre', onclick: () => routeur.aller(`/winning/noter/${id}`) } : null}>
  {#if p}
    <Chemin {etapes} />
    {#if p.suite}<p class="note">Touche l’étape en rouge quand elle est faite.</p>{/if}
    <p><button type="button" class="lien" onclick={() => modifier()}>Modifier</button></p>
  {:else}
    <p class="vide">Cette personne n’est plus dans ton cahier.</p>
  {/if}
</Coque>

<Volet ouvert={ouvert} onfermer={() => (ouvert = false)} label="Modifier la personne">
  <form class="signet wg formulaire volet" onsubmit={(e) => { e.preventDefault(); garder(); }}>
    <h2>Modifier</h2>
    <label>Prénom seulement<input class="champ" bind:value={prenom} autocomplete="off" maxlength="40" /></label>
    <label>Prochaine étape<input class="champ" bind:value={texte} maxlength="60" /></label>
    <label>Quand<input class="champ" type="date" bind:value={jour} /></label>
    <label>Heure<input class="champ" type="time" bind:value={heure} /></label>
    <button type="submit" class="bouton" disabled={!prenom.trim()}>Garder</button>
    {#if p?.faites.length}
      <p class="rubrique">Étapes faites</p>
      <div class="filets">
        {#each p.faites as f, i (i)}
          <div class="rang"><span>{f.texte} · {dateCourte(f.jour)}</span><button type="button" class="lien gris" aria-label="Retirer l’étape {f.texte}" onclick={() => retirerFaite(i)}>Retirer</button></div>
        {/each}
      </div>
    {/if}
    {#if aRetirer}
      <p class="discret">{p?.prenom} et son chemin seront effacés. C’est définitif.</p>
      <button type="button" class="bouton" onclick={retirer}>Effacer {p?.prenom}</button>
    {:else}
      <button type="button" class="lien gris" onclick={() => (aRetirer = true)}>Retirer du cahier</button>
    {/if}
  </form>
</Volet>

<style>
  .volet { background: none; }
</style>
