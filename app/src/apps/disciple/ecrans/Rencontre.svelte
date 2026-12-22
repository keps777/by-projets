<script lang="ts">
  // La rencontre : quatre moments sur un anneau (spec §32). Le chrono survit au rechargement.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { horloge } from '../../../data/temps.svelte.ts';
  import TexteBiblique from '../composants/TexteBiblique.svelte';
  import VoletNote from '../composants/VoletNote.svelte';
  import type { Donnees } from '../modele.ts';
  import { MOMENTS, arc, durees, point } from '../graphes.ts';
  import { chrono } from '../dates.ts';
  import { leconSuivante, leconsFaites, pasEnCours } from '../logique.ts';
  import { terminerRencontre } from '../depot.svelte.ts';
  import { seance } from '../seance.svelte.ts';

  let { donnees, auj, id }: { donnees: Donnees; auj: string; id: string } = $props();

  const r = $derived(donnees.rencontres.find((x) => x.id === id));
  const d = $derived(donnees.disciples.find((x) => x.id === r?.disciple));
  // Sans leçon choisie, la rencontre prend la suivante sur son chemin.
  const lecon = $derived(donnees.lecons.find((x) => x.id === r?.lecon)
    ?? (r && d && !r.faite ? leconSuivante(donnees.lecons, leconsFaites(donnees.rencontres, d.id), pasEnCours(d)) : null));
  const s = $derived(seance.courante?.rencontre === id ? seance.courante : null);
  const minutes = $derived(lecon?.minutes ?? 45);
  const parts = $derived(durees(minutes));
  const moment = $derived(s?.moment ?? 0);
  // L'horloge de l'application bat chaque seconde ; la valeur affichée ne recule jamais sous zéro.
  const ecoule = $derived(s ? Math.max(0, Math.floor((horloge.maintenant - s.debutMoment) / 1000)) : 0);
  const reste = $derived(parts[moment] - ecoule);

  const angles = $derived(parts.reduce<{ de: number; a: number }[]>((acc, p) => {
    const de = acc.length ? acc[acc.length - 1].a : 0;
    return [...acc, { de, a: de + (p * 360) / parts.reduce((x, y) => x + y, 0) }];
  }, []));
  const plein = (i: number) => (i < moment ? 1 : i > moment ? 0 : Math.min(1, ecoule / parts[i]));
  const bouton = $derived.by(() => { const p = angles[moment]; return point(196, 172, 154, p.de + 2 + (p.a - p.de - 4) * plein(moment)); });

  let note = $state(false);

  function suite(): void {
    if (!s || !r) return;
    if (moment < 3) { seance.aller(moment + 1); return; }
    terminer();
    routeur.aller(`/disciple/pas/${r.disciple}`, true);
  }
  function terminer(): void {
    if (!s || !r) return;
    const noted = terminerRencontre({ ...r, lecon: lecon?.id ?? null }, (Date.now() - s.debut) / 1000, s.jour);
    seance.fermer();
    dire(noted ? 'Rencontre notée au point DISCIPLES' : 'Rencontre notée (aucun point DISCIPLES au rapport)');
  }
  function abandonner(): void { seance.fermer(); routeur.aller('/disciple', true); }

  const action = $derived(
    s && !r?.faite ? { label: MOMENTS[moment].suite, onclick: suite }
    : r && !r.faite ? { label: 'Commencer la rencontre', onclick: () => seance.ouvrir(id, auj) }
    : { label: 'Revenir à aujourd’hui', onclick: () => routeur.aller('/disciple', true) }
  );
</script>

{#if !r || !d}
  <Coque titre="Introuvable" retour="/disciple"><p class="discret">Cette rencontre n’existe plus.</p></Coque>
{:else}
  <Coque titre={lecon?.titre ?? 'La rencontre'} surtitre={`Avec ${d.prenom}${r.faite ? ' · faite' : ''}`} retour="/disciple" {action}>
    <div class="fd">
      {#if r.faite}
        <div class="carte"><p class="nom">Rencontre faite · {Math.round(r.secondes / 60)} min</p></div>
        <div class="centre"><a class="lien" href={`/disciple/pas/${d.id}`}>Choisir son prochain pas</a></div>
      {:else}
        <svg viewBox="0 0 392 344" role="timer" aria-label={`Moment ${MOMENTS[moment].nom}`}>
          {#each angles as p, i (i)}
            <path d={arc(196, 172, 154, p.de + 2, p.a - 2)} fill="none" stroke="var(--trait)" stroke-width="16" />
            {#if plein(i) > 0}<path d={arc(196, 172, 154, p.de + 2, p.de + 2 + (p.a - p.de - 4) * plein(i))} fill="none" stroke="var(--encre)" stroke-width="16" />{/if}
          {/each}
          {#each Array.from({ length: 60 }, (_, i) => i * 6) as a (a)}
            {@const [x1, y1] = point(196, 172, 132, a)}
            {@const [x2, y2] = point(196, 172, 126, a)}
            <path d={`M${x1} ${y1}L${x2} ${y2}`} stroke="var(--trait)" stroke-width="1.5" />
          {/each}
          {#if s}<circle cx={bouton[0]} cy={bouton[1]} r="14" fill="var(--rouge)" stroke="var(--papier)" stroke-width="4" />{/if}
          <text x="196" y="110" text-anchor="middle" font-size="13" font-weight="600" letter-spacing="2" fill="var(--gris)">{MOMENTS[moment].nom.toUpperCase()}</text>
          <text class="t" x="196" y="200" text-anchor="middle" font-size="82" fill="var(--encre)">{reste >= 0 ? chrono(reste) : `+${chrono(-reste)}`}</text>
          <text x="196" y="234" text-anchor="middle" font-size="14" fill="var(--gris)">{reste >= 0 ? 'sur' : 'au-delà de'} {Math.round(parts[moment] / 60)} min</text>
        </svg>

        <ol aria-label="Les quatre moments">
          {#each MOMENTS as m, i (m.nom)}
            <li class:fait={i < moment} class:ici={i === moment} aria-current={i === moment ? 'step' : undefined}>{i < moment ? '✓ ' : ''}{m.nom}</li>
          {/each}
        </ol>

        {#if lecon?.passage}<TexteBiblique passage={lecon.passage} />{/if}
        <div class="carte rang-carte">
          <span class="pastille" aria-hidden="true">?</span>
          <span class="corps"><span class="nom">{lecon?.question || 'Qu’est-ce qui te parle ?'}</span><span class="sous">Question à poser</span></span>
        </div>

        <div class="centre">
          <button type="button" class="lien" onclick={() => (note = true)}>Noter en privé</button>
          {#if s}
            {#if moment === 3}<button type="button" class="lien" onclick={() => { terminer(); routeur.aller('/disciple', true); }}>Terminer sans choisir de pas</button>{/if}
            <button type="button" class="lien gris" onclick={abandonner}>Abandonner le chrono</button>
          {/if}
        </div>
      {/if}
    </div>
    <VoletNote ouvert={note} disciple={d.id} disciples={donnees.disciples} {auj} onfermer={() => (note = false)} />
  </Coque>
{/if}

<style>
  ol { list-style: none; margin: 0 0 8px; padding: 0; display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 8px; }
  ol li { display: flex; align-items: center; justify-content: center; height: 40px; border-radius: 20px; border: 1px solid var(--trait); font-size: 14px; font-weight: 600; color: var(--gris); white-space: nowrap; }
  ol li.fait { background: var(--carte-papier); border-color: var(--carte-papier); color: var(--encre); }
  ol li.ici { background: var(--encre); border-color: var(--encre); color: var(--papier); }
  .centre .lien { min-height: 44px; display: inline-flex; align-items: center; }
  p { margin: 0; }
</style>
