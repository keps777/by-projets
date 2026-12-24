<script lang="ts">
  // Une date d'une rencontre (spec §35) : ma réponse, la noter, inviter, la retirer ou la modifier.
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { REPONSES, type Note, type Rencontre, type Reponse } from '../modele.ts';
  import { noteDe } from '../calendrier.ts';
  import { heureMots, long } from '../dates.ts';
  import { inviter } from '../inviter.ts';
  import { garderRencontre } from '../depot.ts';

  let { rencontre, jour, notes, auj, onfermer, onmodifier }: { rencontre: Rencontre; jour: string; notes: Note[]; auj: string; onfermer: () => void; onmodifier: () => void } = $props();

  const note = $derived(noteDe(notes, rencontre.id, jour));
  const reponse = $derived(rencontre.reponses[jour] ?? null);

  function repondre(r: Reponse): void {
    const reponses = { ...rencontre.reponses };
    if (reponses[jour] === r) delete reponses[jour]; else reponses[jour] = r;
    garderRencontre({ ...rencontre, reponses });
  }
  const noter = () => routeur.aller(note ? `/perseverer/cahier/note/${note.id}` : `/perseverer/cahier/nouvelle?r=${rencontre.id}&j=${jour}`);
</script>

<Volet ouvert {onfermer} label={rencontre.titre}>
  <div class="forme">
    <h2>{rencontre.titre}</h2>
    <p class="aide">{[long(jour, auj), heureMots(rencontre.heure), rencontre.lieu].filter(Boolean).join(' · ')}</p>
    <div class="choix egaux" role="group" aria-label="Ma réponse">
      {#each REPONSES as [cle, nom] (cle)}<button type="button" class="puce" aria-pressed={reponse === cle} onclick={() => repondre(cle)}>{nom}</button>{/each}
    </div>
    {#if jour <= auj}
      <button type="button" class="epaisse inverse valider" onclick={noter}>{note ? 'Voir la note' : 'Noter cette rencontre'}</button>
    {:else}
      <button type="button" class="epaisse inverse valider" onclick={() => inviter(rencontre, jour, auj)}>Inviter quelqu’un</button>
    {/if}
    <button type="button" class="lien" onclick={onmodifier}>Modifier la rencontre</button>
    {#if rencontre.hebdo && !note}
      <button type="button" class="lien gris" onclick={() => { garderRencontre({ ...rencontre, sauf: [...rencontre.sauf, jour].sort() }); onfermer(); }}>Pas cette fois (retirer cette date)</button>
    {/if}
  </div>
</Volet>
