<script lang="ts">
  // Un projet de prière : N jours, une chaîne d'heures ou une veille.
  import { untrack } from 'svelte';
  import { nouvelId } from '@core/ids.ts';
  import Volet from '../../../ui/Volet.svelte';
  import Supprimer from './Supprimer.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { ecrireProjet, personnes, projets, retirerProjet } from '../magasin.svelte.ts';
  import { SORTES, type Projet } from '../modele.ts';

  let { id, fermer, fait, retire }: { id: string | null; fermer: () => void; fait?: (id: string) => void; retire?: () => void } = $props();
  let type = $state<Projet['type']>('jours'), nom = $state(''), groupe = $state(''), avec = $state<string[]>([]);
  let jours = $state(21), debut = $state(''), heure = $state('0'), heures = $state(24), date = $state(''), de = $state('22:00'), a = $state('00:00');
  const gens = $derived(personnes());
  const existant = $derived(projets().find((x) => x.id === id));
  const borne = (n: number, min: number, max: number) => Math.min(max, Math.max(min, Math.round(n) || min));
  const valide = $derived(!!nom.trim() && (type === 'jours' ? jours >= 2 : type === 'chaine' ? !!debut && heures >= 1 : !!date && !!de && !!a));

  $effect(() => {
    const cible = id;
    if (!cible) return;
    untrack(() => {
      const p = projets().find((x) => x.id === cible);
      type = p?.type ?? 'jours'; nom = p?.nom ?? ''; groupe = p?.groupe ?? ''; avec = p ? [...p.avec] : [];
      jours = p?.type === 'jours' ? p.jours : 21;
      debut = p?.type === 'chaine' ? p.debut : aujourdhui(); heure = p?.type === 'chaine' ? String(p.heure) : '0'; heures = p?.type === 'chaine' ? p.heures : 24;
      date = p?.type === 'veille' ? p.jour : aujourdhui(); de = p?.type === 'veille' ? p.de : '22:00'; a = p?.type === 'veille' ? p.a : '00:00';
    });
  });

  function garder(e: Event) {
    e.preventDefault();
    if (!valide) return;
    const p = projets().find((x) => x.id === id);
    const base = { id: p?.id ?? nouvelId(), nom: nom.trim(), cree: p?.cree ?? aujourdhui(), avec: [...avec], groupe: groupe.trim() || undefined };
    const n = borne(jours, 2, 100), h = borne(heures, 1, 72);
    ecrireProjet(type === 'jours'
      ? { ...base, type, jours: n, faits: p?.type === 'jours' ? p.faits.slice(0, n) : [], signes: p?.type === 'jours' ? p.signes : [] }
      : type === 'chaine'
        ? { ...base, type, debut, heure: Number(heure), heures: h, prises: p?.type === 'chaine' ? Object.fromEntries(Object.entries(p.prises).filter(([i]) => Number(i) < h)) : {} }
        : { ...base, type, jour: date, de, a, invites: p?.type === 'veille' ? p.invites : [] });
    fait?.(base.id);
    fermer();
  }
</script>

<Volet ouvert={!!id} onfermer={fermer} label={id === 'nouveau' ? 'Nouveau projet' : 'Modifier le projet'}>
  <form class="forme" onsubmit={garder}>
    <h2 class="serif-titre">{id === 'nouveau' ? 'Nouveau projet' : 'Le projet'}</h2>
    {#if id === 'nouveau'}<div class="puces">{#each SORTES as s (s.id)}<button type="button" class="puce" aria-pressed={type === s.id} onclick={() => (type = s.id)}>{s.nom}</button>{/each}</div>{/if}
    <input class="ligne-ecrite" aria-label="Son nom" placeholder="Son nom…" maxlength="60" bind:value={nom} />
    {#if type === 'jours'}
      <div class="puces">{#each [7, 21, 40] as n (n)}<button type="button" class="puce" aria-pressed={jours === n} onclick={() => (jours = n)}>{n} jours</button>{/each}</div>
      <label>Nombre de jours<input class="champ" type="number" inputmode="numeric" min="2" max="100" bind:value={jours} /></label>
    {:else if type === 'chaine'}
      <div class="deux">
        <label>Début<input class="champ" type="date" bind:value={debut} /></label>
        <label>À partir de<select class="champ" bind:value={heure}>{#each Array.from({ length: 24 }, (_, i) => i) as h (h)}<option value={String(h)}>{h} h</option>{/each}</select></label>
      </div>
      <label>Nombre d’heures<input class="champ" type="number" inputmode="numeric" min="1" max="72" bind:value={heures} /></label>
    {:else}
      <label>Le soir du<input class="champ" type="date" bind:value={date} /></label>
      <div class="deux">
        <label>De<input class="champ" type="time" bind:value={de} /></label>
        <label>À<input class="champ" type="time" bind:value={a} /></label>
      </div>
    {/if}
    {#if gens.length}
      <span class="petit">Avec</span>
      <div class="puces">{#each gens as p (p.id)}<button type="button" class="puce" aria-pressed={avec.includes(p.id)} onclick={() => (avec = avec.includes(p.id) ? avec.filter((x) => x !== p.id) : [...avec, p.id])}>{p.nom}</button>{/each}</div>
    {/if}
    <input class="champ" aria-label="Nom du groupe" placeholder="Un groupe (facultatif)" maxlength="40" bind:value={groupe} />
    <span class="petit">N’écris rien de délicat dans le nom.</span>
    <button type="submit" class="noir" disabled={!valide}>{id === 'nouveau' ? 'Commencer' : 'Enregistrer'}</button>
    {#if existant}<Supprimer label="Supprimer ce projet" faire={() => { const cible = existant!.id; fermer(); retire?.(); retirerProjet(cible); }} />{/if}
  </form>
</Volet>
