<script lang="ts">
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Volet from '../../../ui/Volet.svelte';
  import type { Temoignage } from '../modele.ts';
  import { enregistrerTemoignage, supprimerTemoignage } from '../depot.ts';

  let { ouvert, onfermer, t = null, titre = 'Témoignage' }: { ouvert: boolean; onfermer: () => void; t?: Temoignage | null; titre?: string } = $props();
  let jour = $state(''), lieu = $state(''), texte = $state(''), partage = $state(false);
  let confirme = $state(false);

  let etait = false;
  $effect.pre(() => {
    if (ouvert && !etait) { jour = t?.jour ?? aujourdhui(); lieu = t?.lieu ?? ''; texte = t?.texte ?? ''; partage = t?.partage ?? false; confirme = false; }
    etait = ouvert;
  });

  function enregistrer() {
    if (!texte.trim() || !jour) return;
    enregistrerTemoignage({ id: t?.id, jour, lieu, texte, partage, action: t?.action ?? null });
    if (!t) routeur.definir('t', null);
    onfermer();
  }
</script>

<Volet {ouvert} {onfermer} label={titre}>
  <form class="formulaire" onsubmit={(e) => { e.preventDefault(); enregistrer(); }}>
    <h2>{titre}</h2>
    <textarea class="champ" bind:value={texte} rows="6" aria-label="Texte" placeholder="Ce qui s’est passé, sans le nom de la personne." maxlength="1500"></textarea>
    <div class="deux-champs">
      <label><span class="rubrique">Jour</span><input class="champ" type="date" bind:value={jour} /></label>
      <label><span class="rubrique">Lieu (facultatif)</span><input class="champ" bind:value={lieu} autocomplete="off" maxlength="50" /></label>
    </div>
    <label class="coche-ligne"><input type="checkbox" bind:checked={partage} /><span>La personne accepte que ce soit partagé</span></label>
    <button type="submit" class="noir" disabled={!texte.trim() || !jour}>Garder au cahier</button>
    {#if t}<button type="button" class="lien gris" onclick={() => { if (!confirme) { confirme = true; return; } supprimerTemoignage(t!.id); onfermer(); }}>{confirme ? 'Oui, supprimer ce témoignage' : 'Supprimer'}</button>{/if}
  </form>
</Volet>
