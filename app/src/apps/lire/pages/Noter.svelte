<script lang="ts">
  // Noter : quelques mots, des photos, et au besoin le livre et la page.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Photos from '../composants/Photos.svelte';
  import { ajouterNoteLecture, enCours, lecture } from '../depot.ts';
  import { seance } from '../seance.svelte.ts';

  const l = $derived(lecture());
  const etat = seance.etat;
  const depart = lecture();
  const demande = etat?.livre ?? routeur.params.get('livre') ?? enCours(depart)[0]?.id ?? '';
  const b = depart.livres.find((x) => x.id === demande);

  let texte = $state('');
  let photos = $state<string[]>([]);
  let occupe = $state(false);
  let livre = $state(b?.id ?? '');
  let page = $state(b?.page ? String(b.page) : '');
  const repli = etat ? '/lire/seance' : '/lire';
  const vide = $derived(!texte.trim() && !photos.length);

  function garder() {
    if (vide || occupe) return;
    const n = parseInt(page, 10);
    const id = ajouterNoteLecture({ livre: livre || null, type: 'idee', texte, page: livre && n > 0 ? n : null, photos: $state.snapshot(photos) }, aujourdhui());
    if (id && etat && livre === etat.livre) seance.noter(id);
    dire('Note gardée');
    routeur.retour(repli);
  }
</script>

<Coque titre="Noter" retour={repli} action={{ label: 'Garder', onclick: garder, desactive: vide || occupe }} ruban={false}>
  <div class="champs">
    <textarea class="champ" rows="6" bind:value={texte} aria-label="Texte de la note" placeholder="Ce que je retiens"></textarea>
    <Photos bind:ids={photos} bind:occupe />
    <div class="deux">
      <label>Livre
        <select class="champ" bind:value={livre} disabled={!!etat} aria-label="Livre de la note">
          <option value="">Aucun</option>
          {#each l.livres as x (x.id)}<option value={x.id}>{x.titre}</option>{/each}
        </select>
      </label>
      <label>Page <input class="champ" inputmode="numeric" bind:value={page} aria-label="Page de la note" /></label>
    </div>
  </div>
</Coque>

<style>
  textarea { font-family: var(--serif); font-size: 21px; line-height: 1.4; }
</style>
