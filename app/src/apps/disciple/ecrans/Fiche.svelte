<script lang="ts">
  // Un disciple : son chemin, son pas, ma note (spec §32).
  import Coque from '../../commun/Coque.svelte';
  import Volet from '../../../ui/Volet.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Rang from '../composants/Rang.svelte';
  import Trait from '../composants/Trait.svelte';
  import VoletDisciple from '../composants/VoletDisciple.svelte';
  import VoletNote from '../composants/VoletNote.svelte';
  import VoletRencontre from '../composants/VoletRencontre.svelte';
  import { PAS, type Donnees, type Note, type Rencontre } from '../modele.ts';
  import { engagementDe, franchir, joursDe, pasEnCours, reculer, tenus } from '../logique.ts';
  import { court, majuscule, moisDepuis, proche, heureMots } from '../dates.ts';
  import { garderDisciple } from '../depot.svelte.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj, id }: { donnees: Donnees; auj: string; id: string } = $props();

  const d = $derived(donnees.disciples.find((x) => x.id === id));
  const parent = $derived(donnees.disciples.find((x) => x.id === d?.parent));
  const ici = $derived(d ? pasEnCours(d) : 0);
  const engagement = $derived(engagementDe(donnees.engagements, id, auj));
  const notes = $derived(donnees.notes.filter((n) => n.disciple === id).sort((a, b) => b.jour.localeCompare(a.jour)));
  const rencontres = $derived(donnees.rencontres.filter((r) => r.disciple === id).sort((a, b) => b.jour.localeCompare(a.jour)));

  // Le chemin en lacets : Assurance en bas, former un autre en haut.
  const PTS = [[92, 392], [262, 322], [128, 250], [240, 180], [158, 108], [250, 36]] as const;
  const COTES = [1, 1, -1, 1, -1, -1];
  const trace = (de: number, a: number) => PTS.slice(de, a + 1).map(([x, y], i) => {
    if (!i) return `M${x} ${y}`;
    const [px, py] = PTS[de + i - 1];
    return `C${px} ${py - 35} ${x} ${y + 35} ${x} ${y}`;
  }).join('');

  let modifier = $state(false), nouveauPas = $state<number | null>(null);
  let volet = $state<{ rencontre: Rencontre | null } | null>(null);
  let note = $state<{ note: Note | null } | null>(null);
  const precision = (i: number) => (i < ici ? (d!.faits[i] ? majuscule(moisDepuis(d!.faits[i]!, auj)) : 'Fait') : i === ici ? 'En cours' : '');
</script>

{#if !d}
  <Coque titre="Introuvable" retour="/disciple/lignee" onglets={onglets(null)}><p class="discret">Ce disciple n’existe plus.</p></Coque>
{:else}
  <Coque titre={d.prenom} retour="/disciple/lignee" action={{ label: 'Préparer la rencontre', onclick: () => routeur.aller(`/disciple/lecons?d=${id}`) }} onglets={onglets(null)}>
    <div class="fd">
      <p class="sous entete">Depuis {moisDepuis(d.depuis, auj)}{parent ? ` · avec ${parent.prenom}` : ''}</p>
      <svg viewBox="0 0 392 420" role="group" aria-label={`Chemin de ${d.prenom}`}>
        <path d={trace(0, 5)} fill="none" stroke="var(--trait)" stroke-width="16" stroke-linecap="round" />
        {#if ici > 0}<path d={trace(0, Math.min(ici, 5))} fill="none" stroke="var(--encre)" stroke-width="4" stroke-linecap="round" />{/if}
        {#if ici < 5}<path d={trace(ici, 5)} fill="none" stroke="var(--moyen)" stroke-width="2" stroke-linecap="round" stroke-dasharray="2 8" />{/if}
        {#each PAS as nom, i (nom)}
          {@const [x, y] = PTS[i]}
          {@const cote = COTES[i]}
          <g role="button" tabindex="0" aria-label={`Pas ${i + 1} : ${nom}${precision(i) ? `, ${precision(i)}` : ''}`}
            onclick={() => (nouveauPas = i)} onkeydown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); nouveauPas = i; } }}>
            {#if i < ici}
              <circle cx={x} cy={y} r="19" fill="var(--encre)" />
              <path d={`M${x - 7} ${y}l5 5l9-10`} fill="none" stroke="var(--papier)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
            {:else if i === ici}
              <circle cx={x} cy={y} r="25" fill="var(--papier)" stroke="var(--encre)" stroke-width="2.5" />
              <circle cx={x} cy={y} r="11" fill="var(--rouge)" />
            {:else}
              <circle cx={x} cy={y} r="19" fill="var(--papier)" stroke="var(--moyen)" stroke-width="2" />
              <text class="t" {x} y={y + 6} text-anchor="middle" font-size="17" fill="var(--gris)">{i + 1}</text>
            {/if}
            <text class="t" x={x + cote * 36} y={precision(i) ? y + 2 : y + 8} text-anchor={cote > 0 ? 'start' : 'end'} font-size={i === ici ? 23 : 20} fill={i > ici ? 'var(--gris)' : 'var(--encre)'}>{nom}</text>
            {#if precision(i)}<text x={x + cote * 36} y={y + 21} text-anchor={cote > 0 ? 'start' : 'end'} font-size="13" fill="var(--gris)">{precision(i)}</text>{/if}
          </g>
        {/each}
      </svg>

      <ul>
        <li>
          {#if engagement}
            <Rang titre={engagement.action} sous={[engagement.detail, engagement.rythme].filter(Boolean).join(' · ') || 'Son pas'} valeur={`${tenus(engagement)} / ${joursDe(engagement).length}`} href="/disciple/engagements" />
          {:else}
            <Rang titre="Choisir son prochain pas" sous="Aucun engagement en cours" href={`/disciple/pas/${id}`} />
          {/if}
        </li>
        <li>
          <button type="button" class="carte" onclick={() => (note = { note: notes[0] ?? null })}>
            <span class="sous cadenas"><Trait nom="cadenas" />Note privée{notes[0] ? ` · ${court(notes[0].jour, auj)}` : ''}</span>
            <span class="texte">{notes[0]?.texte ?? 'Écrire une note'}</span>
          </button>
        </li>
      </ul>

      {#if rencontres.length}
        <h2 class="rubrique">Rencontres</h2>
        <ul class="filets">
          {#each rencontres.slice(0, 6) as r (r.id)}
            <li><button type="button" class="rang" onclick={() => (volet = { rencontre: r })}>
              <span>{proche(r.jour, auj)}{r.heure ? ` · ${heureMots(r.heure)}` : ''}</span>
              <span class="discret">{r.faite ? '✓ faite' : r.jour < auj ? 'à confirmer' : 'prévue'}</span>
            </button></li>
          {/each}
        </ul>
      {/if}

      <div class="centre">
        <button type="button" class="puce" onclick={() => (volet = { rencontre: null })}>Prévoir une rencontre</button>
        {#if engagement}<a class="lien" href={`/disciple/pas/${id}`}>Nouveau pas</a>{/if}
        {#if notes.length}<button type="button" class="lien" onclick={() => (note = { note: null })}>Nouvelle note</button>{/if}
        <button type="button" class="lien gris" onclick={() => (modifier = true)}>Modifier</button>
      </div>
    </div>

    <VoletDisciple ouvert={modifier} disciple={d} {donnees} {auj} onfermer={() => (modifier = false)} onote={() => routeur.aller('/disciple/lignee', true)} />
    <VoletRencontre ouvert={volet !== null} rencontre={volet?.rencontre} disciple={id} {donnees} {auj} onfermer={() => (volet = null)} />
    <VoletNote ouvert={note !== null} note={note?.note} disciple={id} disciples={donnees.disciples} {auj} onfermer={() => (note = null)} />
    <Volet ouvert={nouveauPas !== null} onfermer={() => (nouveauPas = null)} label="Le pas">
      {#if nouveauPas !== null}
        <div class="forme">
          <h2>{PAS[nouveauPas]}</h2>
          {#if nouveauPas === ici}
            <button type="button" class="valider" onclick={() => { garderDisciple(franchir(d!, auj)); nouveauPas = null; }}>Ce pas est fait</button>
          {:else if nouveauPas === ici - 1}
            <button type="button" class="valider" onclick={() => { garderDisciple(reculer(d!)); nouveauPas = null; }}>Revenir à ce pas</button>
          {:else}
            <p class="discret">{nouveauPas < ici ? 'Ce pas est fait.' : 'Les pas se franchissent dans l’ordre.'}</p>
          {/if}
        </div>
      {/if}
    </Volet>
  </Coque>
{/if}

<style>
  .entete { margin: -14px 0 0; font-size: 14px; color: var(--gris); }
  g[role='button'] { cursor: pointer; }
  .cadenas { display: flex; align-items: center; gap: 6px; }
  .cadenas :global(svg) { width: 14px !important; height: 14px !important; }
  .texte { display: block; margin-top: 6px; font-family: var(--serif); font-size: 19px; line-height: 1.35; white-space: pre-wrap; overflow-wrap: anywhere; }
  h2.rubrique { font-family: var(--sans); font-size: 11px; font-weight: 600; letter-spacing: 0.09em; margin: 8px 0 -6px; }
  .filets { gap: 0 !important; }
  .rang { color: var(--encre); }
  .centre { align-items: center; margin-top: 4px; gap: 18px; }
  .centre .puce { min-height: 44px; border-radius: 22px; }
  .centre a.lien, .centre button.lien { min-height: 44px; display: inline-flex; align-items: center; }
</style>
