<script lang="ts">
  // Le cahier : ce qui revient à relire, puis toutes les notes, par type, livre, fil et mots.
  import Coque from '../../commun/Coque.svelte';
  import { ajouterJours } from '@core/dates.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { normaliser } from '../../../data/catalogue-livres.ts';
  import Carte from '../composants/Carte.svelte';
  import Notes from '../composants/Notes.svelte';
  import Relecture from '../composants/Relecture.svelte';
  import { aRevoir, lecture, repondreRelecture, titreDe } from '../depot.ts';
  import { enFinDePhrase, jourDit, TYPES, type TypeNote } from '../logique.ts';
  import { filsDe } from '../vues.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const l = $derived(lecture());
  const file = $derived(aRevoir(l, auj));
  const item = $derived(file[0]);
  const prochaine = $derived(l.notes.map((n) => n.prochain).filter((p) => p > auj).sort()[0]);
  const type = $derived((routeur.params.get('type') ?? '') as TypeNote | '');
  const livre = $derived(routeur.params.get('livre') ?? '');
  const fil = $derived(routeur.params.get('fil') ?? '');
  const fils = $derived(filsDe(l.notes));
  let q = $state('');
  let chercher = $state(false);
  const cherche = $derived(chercher || !!livre);
  const avecNotes = $derived([...new Set(l.notes.map((n) => n.livre).filter(Boolean) as string[])]);
  const visibles = $derived(l.notes.filter((n) => (!type || n.type === type) && (!livre || n.livre === livre) && (!fil || n.fil === fil)
    && (!q.trim() || normaliser(`${n.texte} ${titreDe(l, n.livre)} ${n.fil ?? ''}`).includes(normaliser(q)))));
  function basculer() {
    chercher = !cherche;
    if (!chercher) { q = ''; routeur.definir('livre', null); }
  }
  const noter = () => routeur.aller(`/lire/noter${livre ? `?livre=${livre}` : ''}`);
  const nb = $derived(l.notes.length);
</script>

<Coque titre={file.length ? `${file.length} à relire` : 'Rien à relire.'} surtitre="Cahier · {nb} {nb > 1 ? 'notes' : 'note'}" onglets={onglets('cahier')} ruban={false}
  secondaire={item ? { label: 'Demain', onclick: () => repondreRelecture(item, false, auj) } : null}
  action={item ? { label: 'Je m’en souviens', onclick: () => repondreRelecture(item, true, auj) } : { label: 'Ajouter une note', onclick: noter }}>
  <span class="l-duo" hidden></span>
  {#if nb}<button type="button" class="loupe" aria-label="Chercher dans le cahier" aria-expanded={cherche} onclick={basculer}><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5" /><path d="M15.5 15.5L21 21" /></svg></button>{/if}

  {#if cherche}
    <div class="filtres">
      <input class="champ" type="search" bind:value={q} placeholder="Chercher" aria-label="Chercher dans les notes" />
      <select class="champ" value={livre} onchange={(e) => routeur.definir('livre', e.currentTarget.value || null)} aria-label="Livre">
        <option value="">Tous les livres</option>
        {#each avecNotes as id (id)}<option value={id}>{titreDe(l, id)}</option>{/each}
      </select>
    </div>
  {/if}

  {#if item}
    {#key item.note?.id ?? item.livre?.id}<Relecture {l} {item} sur={file.length} />{/key}
  {:else}
    <p class="discret">{nb ? `Rien à relire aujourd’hui.${prochaine ? enFinDePhrase(` Prochaine note ${prochaine === ajouterJours(auj, 1) ? 'demain' : `le ${jourDit(prochaine, auj)}`}`) : ''}` : 'Ce que tu gardes en lisant se retrouve ici, et te revient à relire.'}</p>
  {/if}

  {#if nb}
    <div class="l-pilules types" role="group" aria-label="Types de notes">
      <button type="button" class="l-pilule" aria-pressed={!type} onclick={() => routeur.definir('type', null)}>Tout</button>
      {#each TYPES as t (t.id)}
        <button type="button" class="l-pilule" aria-pressed={type === t.id} onclick={() => routeur.definir('type', type === t.id ? null : t.id)}>{t.pluriel}</button>
      {/each}
    </div>
    {#if fil}<div class="l-pilules filtre-fil"><button type="button" class="l-pilule" aria-pressed="true" onclick={() => routeur.definir('fil', null)}>Fil : {fil} ✕</button></div>{/if}
    <Notes {l} notes={visibles} />
    {#if !visibles.length}<p class="discret">Aucune note ne correspond.</p>{/if}
    {#if fils.length && !fil}
      <div class="l-pile fils">
        {#each fils as f (f.nom)}
          <Carte signe="⌇" sur="Fil rouge · {f.livres} {f.livres > 1 ? 'livres' : 'livre'} · {f.notes} {f.notes > 1 ? 'notes' : 'note'}" titre={f.nom} onclick={() => routeur.definir('fil', f.nom)} />
        {/each}
      </div>
    {/if}
    {#if item}<button type="button" class="lien" onclick={noter}>Ajouter une note</button>{/if}
  {/if}
</Coque>

<style>
  .loupe { position: absolute; top: calc(var(--haut-sûr) + 14px); right: 24px; z-index: 2; width: 46px; height: 46px; border-radius: 23px; border: 1px solid var(--trait); background: var(--carte-papier); display: flex; align-items: center; justify-content: center; padding: 0; }
  .loupe svg { width: 20px; height: 20px; fill: none; stroke: var(--encre); stroke-width: 2; }
  .filtres { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 10px; margin-bottom: 14px; }
  .types { margin: 22px 0 14px; flex-wrap: nowrap; gap: 4px; overflow-x: auto; scrollbar-width: none; }
  .types .l-pilule { flex: 1 0 auto; padding: 0 10px; font-size: 13px; }
  .filtre-fil { margin-bottom: 10px; }
  .fils { margin-top: 8px; }
</style>
