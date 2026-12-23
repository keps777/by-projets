<script lang="ts">
  // Relire la journée : ce que je demandais, ce que j'ai reçu. Rien n'est obligatoire.
  import Coque from '../../commun/Coque.svelte';
  import { maintenantLocal } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Demandes from '../composants/Demandes.svelte';
  import { jourLong } from '../dates.ts';
  import { projets } from '../depot.ts';
  import { ecrireMot, mots } from '../depot-mots.ts';
  import { toutesDates } from '../logique.ts';
  import { GENRES } from '../modele.ts';

  let { id }: { id: string } = $props();

  const jour = $derived(maintenantLocal().jour);
  const d = $derived(toutesDates(projets()).find((x) => x.jeune.id === id));
  // Les mots de ce jour : reliés à lui, ou écrits pour cette intention à cette date.
  const ecrits = $derived(mots().filter((x) => x.jeuneId === id || (!x.jeuneId && !!d && x.projetId === d.projet.id && x.jour === d.jeune.jour)));
  let recu = $state('');
  let merci = $state('');

  function garder() {
    if (d) {
      if (recu.trim()) ecrireMot(recu, 'recu', d.projet.id, undefined, id);
      if (merci.trim()) ecrireMot(merci, 'merci', d.projet.id, undefined, id);
    }
    routeur.aller('/jeuner', true);
  }
  const vide = $derived(!recu.trim() && !merci.trim());
</script>

<Coque titre={d ? 'Relis ta journée' : 'Jeûne introuvable'} surtitre={d ? jourLong(d.jeune.jour) : ''} retour="/jeuner"
  action={d ? { label: vide ? 'Terminer' : 'Garder', onclick: garder } : null}>
  {#if d}
    <p class="rubrique">Tu cherchais</p>
    <p class="intention">{d.projet.intention}</p>
    {#if d.projet.demandes?.length}<Demandes projet={d.projet} {jour} ajout={false} />{/if}

    <label class="etiq rubrique" for="recu">Qu’as-tu reçu ?</label>
    <textarea id="recu" class="champ" rows="3" maxlength="2000" placeholder="Une parole, une paix, une décision… ou rien de clair encore." bind:value={recu}></textarea>
    <label class="etiq rubrique" for="merci">Pour quoi dis-tu merci ?</label>
    <textarea id="merci" class="champ" rows="2" maxlength="2000" placeholder="Merci pour…" bind:value={merci}></textarea>

    {#if ecrits.length}
      <p class="rubrique etiq">Déjà dans ton cahier</p>
      <div class="pile">
        {#each ecrits as x (x.id)}
          <a class="carte" href="/jeuner/ecrire/{x.id}"><span class="titre-carte">{x.texte}</span><span class="sous">{GENRES.find((g) => g.id === x.genre)?.nom}</span></a>
        {/each}
      </div>
    {/if}
  {/if}
</Coque>

<style>
  .intention { margin: 6px 0 14px; font-family: var(--serif); font-size: 24px; line-height: 1.3; overflow-wrap: anywhere; }
  label { display: block; }
</style>
