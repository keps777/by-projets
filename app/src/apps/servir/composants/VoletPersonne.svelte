<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Oter from './Oter.svelte';
  import { garderPersonne, oterPersonne } from '../depot.ts';
  import { STADES, type Personne, type Stade } from '../modele.ts';

  let { ouvert, p = null, onfermer, onecrire = null }: { ouvert: boolean; p?: Personne | null; onfermer: () => void; onecrire?: ((id: string) => void) | null } = $props();

  let prenom = $state(''), stade = $state<Stade>('recu'), pas = $state(''), quand = $state(''), attend = $state(false), question = $state(''), depuis = $state('');
  let etait = false;
  $effect.pre(() => {
    if (ouvert && !etait) {
      prenom = p?.prenom ?? ''; stade = p?.stade ?? 'recu'; pas = p?.pas ?? ''; quand = p?.quand ?? '';
      attend = !!p?.attend; question = p?.question ?? ''; depuis = p?.attend ?? aujourdhui();
    }
    etait = ouvert;
  });

  function garder(e: SubmitEvent): void {
    e.preventDefault();
    if (garderPersonne({ id: p?.id, prenom, stade, pas, quand: quand || null, attend: attend ? depuis || aujourdhui() : null, question })) onfermer();
  }
  const titre = $derived(p ? p.prenom : 'Une personne');
</script>

<Volet {ouvert} {onfermer} label={titre}>
  <form class="formulaire" onsubmit={garder}>
    <h2>{titre}</h2>
    {#if p}
      <div class="deux">
        <button type="button" class="bouton" onclick={() => { onfermer(); onecrire?.(p!.id); }}>Écrire</button>
        <button type="button" class="bouton" onclick={() => { onfermer(); routeur.aller(`/servir/retour?p=${p!.id}`); }}>Noter une conversation</button>
      </div>
    {/if}
    <label><span class="rubrique">Prénom</span><input class="champ" bind:value={prenom} maxlength="30" autocomplete="off" /></label>
    <div class="puces" role="group" aria-label="Étape">
      {#each STADES as s (s.id)}<button type="button" class="puce" aria-pressed={stade === s.id} onclick={() => (stade = s.id)}>{s.nom}</button>{/each}
    </div>
    <label><span class="rubrique">Le prochain pas</span><input class="champ" bind:value={pas} maxlength="120" autocomplete="off" /></label>
    <label><span class="rubrique">Jour (facultatif)</span><input class="champ" type="date" bind:value={quand} /></label>
    {#if quand}<button type="button" class="lien gris gauche" onclick={() => (quand = '')}>Sans date</button>{/if}
    <label class="coche"><input type="checkbox" bind:checked={attend} /><span>Attend ta réponse</span></label>
    {#if attend}
      <label><span class="rubrique">Sa question</span><textarea class="champ" rows="2" bind:value={question} maxlength="300"></textarea></label>
      <label><span class="rubrique">Depuis le</span><input class="champ" type="date" bind:value={depuis} max={aujourdhui()} /></label>
    {/if}
    <p class="discret">Un prénom suffit : ni numéro, ni santé, ni famille.</p>
    <button type="submit" class="valider" disabled={!prenom.trim()}>Garder</button>
    {#if p}<Oter label="Supprimer cette personne" sur="Toucher encore : sa fiche et ses conversations seront effacées" onoter={() => { oterPersonne(p!.id); onfermer(); }} />{/if}
  </form>
</Volet>
