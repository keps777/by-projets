<script lang="ts">
  import Volet from '../../../ui/Volet.svelte';
  import { corrigerChiffres } from '../depot.ts';
  import { chiffresVides, nombreSaisi, type Marche } from '../logique.ts';
  import { STADES, type Chiffres, type Stade } from '../modele.ts';

  let { ouvert, marches, passes, auj, onfermer }: { ouvert: boolean; marches: Marche[]; passes: Chiffres | null; auj: string; onfermer: () => void } = $props();

  let champs = $state<Record<Stade, string>>({ recu: '', repondu: '', discute: '', rencontre: '' });
  let etait = false;
  $effect.pre(() => {
    if (ouvert && !etait) for (const m of marches) champs[m.stade] = m.corrige ? String(m.n) : '';
    etait = ouvert;
  });
  function garder(e: SubmitEvent): void {
    e.preventDefault();
    const c = chiffresVides();
    for (const s of STADES) c[s.id] = nombreSaisi(champs[s.id]);
    corrigerChiffres(auj, c);
    onfermer();
  }
  const semainePassee = $derived(passes ? STADES.filter((s) => passes[s.id] != null).map((s) => `${passes[s.id]} ${s.marche}`).join(' · ') : '');
</script>

<Volet {ouvert} {onfermer} label="Chiffres de la semaine">
  <form class="formulaire" onsubmit={garder}>
    <h2>Cette semaine</h2>
    <p class="discret">Laisse vide pour compter d’après les personnes notées.</p>
    <div class="deux">
      {#each marches as m, i (m.stade)}
        <label><span class="rubrique">{STADES[i].marche}</span><input class="champ" inputmode="numeric" bind:value={champs[m.stade]} placeholder={String(m.suivi)} maxlength="6" autocomplete="off" /></label>
      {/each}
    </div>
    {#if semainePassee}<p class="discret">Semaine passée : {semainePassee}</p>{/if}
    <button type="submit" class="valider">Garder</button>
    <button type="button" class="lien gris" onclick={() => { corrigerChiffres(auj, chiffresVides()); onfermer(); }}>Suivre de nouveau les personnes</button>
  </form>
</Volet>
