<script lang="ts">
  // Nouveau bulletin (on colle la liste) ou correction : les coches des sujets inchangés restent.
  import { untrack } from 'svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { nouvelId } from '@core/ids.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ajouterBulletin, bulletins, ecrireBulletin, retirerBulletin } from '../magasin.svelte.ts';
  import { composer, lireSujets, remplacer } from '../bulletins.ts';
  import { pluriel } from '../logique.ts';
  import { jourCourt } from '../etat.svelte.ts';

  /** `id` : « nouveau », l'identifiant d'un bulletin, ou null (fermée). */
  let { id, fermer, fait, supprime }: { id: string | null; fermer: () => void; fait?: (id: string) => void; supprime?: () => void } = $props();
  let titre = $state(''), texte = $state(''), sur = $state(false);
  const deja = $derived(bulletins().find((b) => b.id === id));
  const lu = $derived(lireSujets(texte));

  $effect(() => {
    const voulu = id;
    if (!voulu) return;
    untrack(() => {
      const b = bulletins().find((x) => x.id === voulu);
      titre = b?.titre ?? ''; texte = b ? composer(b.sujets) : ''; sur = false;
    });
  });

  function valider(e: Event) {
    e.preventDefault();
    if (!lu.sujets.length) return;
    const nom = titre.trim() || lu.titre || `Bulletin du ${jourCourt(aujourdhui())}`;
    if (deja) ecrireBulletin({ ...remplacer(deja, lu.sujets, nouvelId), titre: nom });
    else { const b = ajouterBulletin(nom, lu.sujets); if (b) fait?.(b.id); }
    fermer();
  }
</script>

<Volet ouvert={!!id} onfermer={fermer} label={id === 'nouveau' ? 'Nouveau bulletin' : 'Modifier le bulletin'}>
  <form onsubmit={valider}>
    <h2 class="serif-titre">{id === 'nouveau' ? 'Nouveau bulletin' : 'Le bulletin'}</h2>
    <input class="ligne-ecrite" aria-label="Titre" placeholder={lu.titre || 'Titre…'} bind:value={titre} />
    <textarea class="champ" rows="9" aria-label="Les sujets" placeholder={'Colle ta liste ici, un sujet par ligne.\n1. …\n2. …'} bind:value={texte}></textarea>
    <p class="petit" role="status">{lu.sujets.length ? `${pluriel(lu.sujets.length, 'sujet')} ${lu.sujets.length > 1 ? 'lus' : 'lu'}` : 'Les numéros et les puces sont reconnus.'}</p>
    <button type="submit" class="noir" disabled={!lu.sujets.length}>{deja ? 'Enregistrer' : lu.sujets.length ? `Créer · ${pluriel(lu.sujets.length, 'sujet')}` : 'Créer le bulletin'}</button>
    {#if deja}
      <button type="button" class="lien gris" onclick={() => { if (!sur) { sur = true; return; } const x = deja.id; fermer(); supprime?.(); retirerBulletin(x); }}>{sur ? 'Toucher encore pour supprimer' : 'Supprimer ce bulletin'}</button>
    {/if}
  </form>
</Volet>

<style>
  form { display: flex; flex-direction: column; gap: 12px; }
  h2 { margin: 0; font-size: 30px; }
  textarea { font-size: 16px; }
  p { margin: 0; }
</style>
