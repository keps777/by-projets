<script lang="ts">
  // La synthèse : une phrase, trois idées, un acte.
  import Coque from '../../commun/Coque.svelte';
  import { ajouterJours } from '@core/dates.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { lecture, majFicheLivre, noterActe, notesDuLivre } from '../depot.ts';
  import { nomDuType } from '../logique.ts';

  let { id }: { id: string } = $props();
  const l = lecture();
  // La page est recréée à chaque livre : la valeur de départ suffit.
  const livre = l.livres.find((b) => b.id === id);
  const s = livre?.fiche.synthese;
  // svelte-ignore state_referenced_locally
  const notes = notesDuLivre(l, id);
  let phrase = $state(s?.phrase ?? '');
  let idees = $state([0, 1, 2].map((i) => s?.idees[i] ?? ''));
  let acte = $state(s?.acte ?? '');
  let pour = $state(s?.pour ?? '');
  let relire = $state(s ? s.prochain !== null : true);
  const vide = $derived(!phrase.trim() && !idees.some((i) => i.trim()) && !acte.trim());

  function reprendre(texte: string) {
    const i = idees.findIndex((x) => !x.trim());
    if (i < 0) dire('Les trois idées sont déjà écrites');
    else idees[i] = texte;
  }
  function garder() {
    if (!livre || vide) return;
    const auj = aujourdhui();
    majFicheLivre(id, { synthese: { phrase: phrase.trim(), idees: idees.map((i) => i.trim()), acte: acte.trim(), pour: pour.trim(), le: s?.le ?? auj, rang: s?.rang ?? 0, prochain: relire ? s?.prochain ?? ajouterJours(auj, 30) : null } });
    noterActe(id, acte, auj);
    dire('Synthèse gardée');
    routeur.retour(`/lire/livre/${id}`);
  }
</script>

<Coque titre="Résume." surtitre={livre?.titre ?? 'Livre introuvable'} retour="/lire/livre/{id}" ruban={false} action={{ label: 'Garder ma synthèse', onclick: garder, desactive: !livre || vide }}>
  <div class="champs">
    <label>En une phrase
      <textarea class="champ" rows="2" bind:value={phrase} placeholder="Ce livre dit que…"></textarea>
    </label>
    {#each [0, 1, 2] as i (i)}
      <label>Idée {i + 1}
        <textarea class="champ" rows="2" bind:value={idees[i]}></textarea>
      </label>
    {/each}
    <label>Un acte
      <textarea class="champ" rows="2" bind:value={acte} placeholder="Ce que je vais faire"></textarea>
    </label>
    <label>Je vais l’enseigner à
      <input class="champ" bind:value={pour} placeholder="Une personne, un groupe" />
    </label>
    <button type="button" class="rang" role="switch" aria-checked={relire} onclick={() => (relire = !relire)}><span>Me la faire relire dans 30 jours</span><span class="fleche">{relire ? 'Oui' : 'Non'}</span></button>
  </div>
  {#if notes.length}
    <section class="bloc">
      <p class="rubrique">Tes notes · touche pour en faire une idée</p>
      <div class="filets">
        {#each notes as n (n.id)}
          <button type="button" class="rang" onclick={() => reprendre(n.texte)}><span class="gauche"><span>{n.texte}</span><span class="discret">{nomDuType(n.type)}{n.page ? `, p. ${n.page}` : ''}</span></span></button>
        {/each}
      </div>
    </section>
  {/if}
</Coque>
