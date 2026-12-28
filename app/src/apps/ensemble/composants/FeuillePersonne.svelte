<script lang="ts">
  // Quelqu'un avec qui je prie : prénom, jour de rendez-vous, numéro. Rien d'autre.
  import { untrack } from 'svelte';
  import { JOURS_COURTS } from '@core/dates.ts';
  import Volet from '../../../ui/Volet.svelte';
  import Supprimer from './Supprimer.svelte';
  import { ajouterPersonne, ecrirePersonne, personnes, retirerPersonne } from '../magasin.svelte.ts';

  let { id, fermer, fait, retiree }: { id: string | null; fermer: () => void; fait?: (id: string) => void; retiree?: () => void } = $props();
  let nom = $state(''), jour = $state<number | undefined>(undefined), tel = $state('');

  $effect(() => {
    const cible = id;
    if (!cible) return;
    untrack(() => {
      const p = personnes().find((x) => x.id === cible);
      nom = p?.nom ?? ''; jour = p?.jour; tel = p?.tel ?? '';
    });
  });

  function garder(e: Event) {
    e.preventDefault();
    if (!nom.trim()) return;
    const p = personnes().find((x) => x.id === id) ?? ajouterPersonne(nom)!;
    ecrirePersonne({ ...p, nom: nom.trim(), jour, tel: tel.trim() || undefined });
    fait?.(p.id);
    fermer();
  }
</script>

<Volet ouvert={!!id} onfermer={fermer} label={id === 'nouveau' ? 'Ajouter quelqu’un' : 'Modifier la personne'}>
  <form class="forme" onsubmit={garder}>
    <h2 class="serif-titre">{id === 'nouveau' ? 'Quelqu’un' : 'La personne'}</h2>
    <input class="ligne-ecrite" aria-label="Prénom" placeholder="Prénom…" autocomplete="off" maxlength="40" bind:value={nom} />
    <span class="petit">Notre jour (facultatif)</span>
    <div class="puces">{#each JOURS_COURTS as j, i (j)}<button type="button" class="puce" aria-pressed={jour === i} onclick={() => (jour = jour === i ? undefined : i)}>{j}</button>{/each}</div>
    <label>Numéro WhatsApp (facultatif)<input class="champ" type="tel" autocomplete="off" placeholder="+1…" bind:value={tel} /></label>
    <span class="petit">N’écris rien de délicat : un prénom suffit.</span>
    <button type="submit" class="noir" disabled={!nom.trim()}>{id === 'nouveau' ? 'Ajouter' : 'Enregistrer'}</button>
    {#if id && id !== 'nouveau'}<Supprimer label="Supprimer cette personne" faire={() => { const cible = id!; fermer(); retiree?.(); retirerPersonne(cible); }} />{/if}
  </form>
</Volet>
