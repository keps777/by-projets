<script lang="ts">
  // Mes apps (spec §49) : toutes les applications du téléphone et de la suite, rangées par thème. Une touche ouvre.
  import Signe from '../../apps/commun/Signe.svelte';
  import EcranPage from '../../ui/EcranPage.svelte';
  import EnTete from '../../ui/EnTete.svelte';
  import Tuiles from './Tuiles.svelte';
  import VoletLien from './VoletLien.svelte';
  import VoletTheme from './VoletTheme.svelte';
  import VoletRaccourcis from './VoletRaccourcis.svelte';
  import VoletSecours from './VoletSecours.svelte';
  import { lienRaccourci, nouvelOnglet } from './adresses.ts';
  import { siteDeSecours } from './defauts.ts';
  import { contenu, enregistrerLien, remettre, supprimes } from './depot.ts';
  import { guetter } from './guet.ts';
  import { chercher, visibles, type Lien } from './logique.ts';
  import './volets.css';

  let { params: _ = {} }: { params?: Record<string, string> } = $props();

  let edition = $state(false);
  let recherche = $state('');
  let voletLien = $state<{ id: string | null; theme: string } | null>(null);
  let voletTheme = $state<{ id: string | null } | null>(null);
  let aide = $state(false);

  const tous = $derived(contenu());
  const cherche = $derived(recherche.trim() !== '');
  const groupes = $derived(chercher(edition ? tous : visibles(tous), recherche));
  const themes = $derived(tous.map((g) => g.theme));
  const liens = $derived(tous.flatMap((g) => g.liens));
  const retires = $derived(edition ? supprimes() : []);
  // Relus dans le contenu à jour : la feuille suit les déplacements.
  const lienChoisi = $derived(liens.find((l) => l.id === voletLien?.id) ?? null);
  const groupeChoisi = $derived(tous.find((g) => g.theme.id === voletTheme?.id) ?? null);

  const place = (ids: string[], id: string | undefined) => (id && ids.includes(id) ? `${ids.indexOf(id) + 1} sur ${ids.length}` : '');
  const placeLien = $derived(place(tous.find((g) => g.theme.id === lienChoisi?.theme)?.liens.map((l) => l.id) ?? [], lienChoisi?.id));
  const aller = (id: string) => document.getElementById(`theme-${id}`)?.scrollIntoView({ block: 'start' });
  const choisir = (l: Lien) => (voletLien = { id: l.id, theme: l.theme });

  // Une tuile qui vise une application : on guette son ouverture.
  let secours = $state<Lien | null>(null);
  let arreter = () => {};
  function ouvrir(l: Lien) {
    arreter();
    secours = null;
    if (!nouvelOnglet(l.url) && !l.url.startsWith('/')) arreter = guetter((echec) => (secours = echec ? l : null));
  }
  $effect(() => () => arreter());
  function parRaccourci(l: Lien) {
    enregistrerLien({ ...l, url: lienRaccourci(`Ouvrir ${l.nom}`) });
    secours = null;
    aide = true;
  }
</script>

<div class="mes-apps">
  <EcranPage gap={20}>
    <EnTete titre="Mes apps">
      {#snippet droite()}<button type="button" class="second" aria-pressed={edition} onclick={() => (edition = !edition)}>{edition ? 'Terminé' : 'Modifier'}</button>{/snippet}
    </EnTete>

    <form class="recherche" role="search" onsubmit={(e) => { e.preventDefault(); (document.activeElement as HTMLElement | null)?.blur(); }}>
      <Signe nom="loupe" taille={20} />
      <input type="search" bind:value={recherche} placeholder="Chercher une application" aria-label="Chercher une application" enterkeyhint="search" autocomplete="off" autocorrect="off" spellcheck="false" />
    </form>

    {#if !cherche && groupes.length > 1}
      <nav class="themes" aria-label="Aller à un thème">
        {#each groupes as g (g.theme.id)}<button type="button" onclick={() => aller(g.theme.id)}>{g.theme.nom}</button>{/each}
      </nav>
    {/if}

    {#each groupes as g (g.theme.id)}
      <section id="theme-{g.theme.id}" aria-label={g.theme.nom}>
        <div class="tete">
          <h2 class="etiquette">{g.theme.nom}{g.theme.masque ? ' · masqué' : ''}</h2>
          {#if edition}<button type="button" class="action" aria-label="Modifier le thème {g.theme.nom}" onclick={() => (voletTheme = { id: g.theme.id })}>Thème…</button>{/if}
        </div>
        <Tuiles liens={g.liens} {edition} onchoisir={choisir} onajouter={() => (voletLien = { id: null, theme: g.theme.id })} onouvrir={ouvrir} />
      </section>
    {:else}
      <p class="muted">{cherche ? 'Aucune application à ce nom.' : 'Rien à montrer. Touche « Modifier » pour ajouter un thème.'}</p>
    {/each}

    {#if cherche}
      <!-- Pendant une recherche, seuls les résultats restent. -->
    {:else if edition}
      <button type="button" class="second" onclick={() => (voletTheme = { id: null })}>Nouveau thème</button>
      {#if retires.length}
        <button type="button" class="second" onclick={remettre}>Remettre ce qui a été supprimé ({retires.length})</button>
      {/if}
    {:else}
      <div class="carte aide">
        <p class="muted">Les tuiles « raccourci » ont besoin d’un raccourci iOS à leur nom, à créer une fois.</p>
        <button type="button" class="second" onclick={() => (aide = true)}>Créer les raccourcis</button>
      </div>
    {/if}
  </EcranPage>

  {#if voletLien && (!voletLien.id || lienChoisi)}
    <VoletLien lien={lienChoisi} theme={voletLien.theme} {themes} place={placeLien} onfermer={() => (voletLien = null)} />
  {/if}
  {#if voletTheme && (!voletTheme.id || groupeChoisi)}
    <VoletTheme theme={groupeChoisi?.theme ?? null} nombre={groupeChoisi?.liens.length ?? 0} place={place(themes.map((t) => t.id), groupeChoisi?.theme.id)} onfermer={() => (voletTheme = null)} />
  {/if}
  {#if secours}<VoletSecours lien={secours} site={siteDeSecours(secours)} onraccourci={() => secours && parRaccourci(secours)} onfermer={() => (secours = null)} />{/if}
  {#if aide}<VoletRaccourcis liens={liens.filter((l) => !l.masque)} onfermer={() => (aide = false)} />{/if}
</div>

<style>
  .recherche { position: relative; flex: none; display: flex; flex-direction: row; align-items: center; color: var(--muted); }
  .recherche :global(svg) { position: absolute; left: 14px; pointer-events: none; }
  .recherche input { appearance: none; -webkit-appearance: none; min-height: 48px; padding-left: 44px; color: var(--texte); border-radius: 16px; }
  .themes { flex: none; display: flex; gap: 8px; overflow-x: auto; margin: 0 -16px; padding: 0 16px; }
  .themes button { flex: none; min-height: 40px; padding: 0 14px; border-radius: 20px; border: 1px solid var(--ligne); background: var(--surface); font-size: 13px; font-weight: 500; white-space: nowrap; }
  section { flex: none; scroll-margin-top: calc(12px + var(--haut-sûr)); }
  .tete { display: flex; align-items: center; justify-content: space-between; gap: 12px; min-height: 28px; margin-bottom: 8px; }
  .aide { flex: none; display: flex; flex-direction: column; gap: 10px; padding: 14px 16px; }
  .aide p { font-size: 13px; line-height: 1.5; }
</style>
