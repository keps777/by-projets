<script lang="ts">
  // Les leçons, rangées en six colonnes selon les pas (spec §32).
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import VoletLecon from '../composants/VoletLecon.svelte';
  import VoletRencontre from '../composants/VoletRencontre.svelte';
  import { PAS, type Donnees, type Lecon } from '../modele.ts';
  import { aVenir, leconSuivante, leconsFaites, pasEnCours, rangLecon } from '../logique.ts';
  import { garderRencontre } from '../depot.svelte.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj }: { donnees: Donnees; auj: string } = $props();

  const d = $derived(donnees.disciples.find((x) => x.id === routeur.params.get('d')) ?? null);
  const faites = $derived(d ? leconsFaites(donnees.rencontres, d.id) : new Set<string>());
  const suivante = $derived(d ? leconSuivante(donnees.lecons, faites, pasEnCours(d)) : null);
  const colonnes = $derived(PAS.map((_, i) => donnees.lecons.filter((l) => l.pas === i)));
  // Une case de plus par colonne pour ajouter ; au moins quatre rangées pour le dessin.
  const rangees = $derived(Math.max(4, ...colonnes.map((c) => c.length + 1)));
  const bas = $derived(rangees * 64 + 20);
  const yDe = (k: number) => bas - 76 - k * 64;
  const COUPE: string[][] = [['Assu-', 'rance'], ['Parole'], ['Prière'], ['Commu-', 'nion'], ['Témoi-', 'gnage'], ['Former']];

  let choisie = $state<string | null>(null);
  const lecon = $derived(donnees.lecons.find((l) => l.id === choisie) ?? suivante ?? donnees.lecons[0] ?? null);
  const apres = $derived(donnees.lecons.filter((l) => !faites.has(l.id) && l.id !== lecon?.id).sort((a, b) => a.pas - b.pas).find((l) => !lecon || l.pas >= lecon.pas) ?? null);

  let edition = $state<{ lecon: Lecon | null; pas: number } | null>(null);
  let prevoir = $state(false);
  const ouvrir = (e: KeyboardEvent, f: () => void) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } };

  function choisir(): void {
    if (!d || !lecon) return;
    const r = aVenir(donnees.rencontres, auj).find((x) => x.disciple === d.id);
    if (!r) { prevoir = true; return; }
    garderRencontre({ ...r, lecon: lecon.id });
    dire(`Leçon choisie pour ${d.prenom}`);
    routeur.aller('/disciple');
  }
  const action = $derived(
    d && lecon ? { label: `Choisir pour ${d.prenom}`, onclick: choisir }
    : { label: 'Nouvelle leçon', onclick: () => (edition = { lecon: null, pas: d ? Math.min(5, pasEnCours(d)) : 0 }) }
  );
  const titre = $derived(donnees.lecons.length ? `${donnees.lecons.length} leçon${donnees.lecons.length > 1 ? 's' : ''}` : 'Les leçons');
</script>

<Coque {titre} surtitre={d ? `Avec ${d.prenom}` : ''} retour={d ? `/disciple/d/${d.id}` : '/disciple'} {action} onglets={onglets(null)}>
  <div class="fd">
    <svg viewBox={`0 0 392 ${bas + 34}`} role="group" aria-label="Les leçons rangées selon les six pas">
      {#each colonnes as col, i (i)}
        {@const x = 2 + i * 66}
        {#each col as l, k (l.id)}
          {@const y = yDe(k)}
          {@const fait = faites.has(l.id)}
          <g role="button" tabindex="0" aria-label={`${PAS[i]} ${k + 1} : ${l.titre}${fait ? ', faite' : ''}`} aria-pressed={l.id === lecon?.id}
            onclick={() => (choisie = l.id)} onkeydown={(e) => ouvrir(e, () => (choisie = l.id))}>
            <rect {x} {y} width="56" height="56" rx="12" fill={fait ? 'var(--encre)' : 'var(--carte-papier)'} stroke={l.id === lecon?.id ? 'var(--encre)' : 'var(--trait)'} stroke-width={l.id === lecon?.id ? 2.5 : 1} />
            {#if fait}
              <path d={`M${x + 20} ${y + 28}l6 6l11-12`} fill="none" stroke="var(--papier)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
              {#if l.id === lecon?.id}<circle cx={x + 48} cy={y + 8} r="5" fill="var(--moyen)" />{/if}
            {:else if l.id === suivante?.id}
              <circle cx={x + 28} cy={y + 28} r="9" fill="var(--rouge)" />
            {:else}
              <text class="t" x={x + 28} y={y + 35} text-anchor="middle" font-size="19" fill="var(--gris)">{k + 1}</text>
            {/if}
          </g>
        {/each}
        {@const yp = yDe(col.length)}
        <g role="button" tabindex="0" aria-label={`Ajouter une leçon : ${PAS[i]}`} onclick={() => (edition = { lecon: null, pas: i })} onkeydown={(e) => ouvrir(e, () => (edition = { lecon: null, pas: i }))}>
          <rect {x} y={yp} width="56" height="56" rx="12" fill="transparent" stroke="var(--trait)" stroke-dasharray="3 5" />
          <text class="t" x={x + 28} y={yp + 36} text-anchor="middle" font-size="22" fill="var(--gris)">+</text>
        </g>
        {#each COUPE[i] as mot, m (m)}
          <text x={x + 28} y={bas + 8 + m * 16} text-anchor="middle" font-size="13" font-weight={d && pasEnCours(d) === i ? 600 : 400} fill={d && pasEnCours(d) === i ? 'var(--encre)' : 'var(--gris)'}>{mot}</text>
        {/each}
      {/each}
    </svg>

    {#if lecon}
      <button type="button" class="carte forte" onclick={() => (edition = { lecon, pas: lecon.pas })} aria-label={`Modifier la leçon ${lecon.titre}`}>
        <span class="rubrique">{PAS[lecon.pas]} · {rangLecon(donnees.lecons, lecon)}</span>
        <span class="titre-l">{lecon.titre}</span>
        <span class="sous">{[lecon.passage, `${lecon.minutes} min`].filter(Boolean).join(' · ')}</span>
      </button>
      {#if apres}
        <button type="button" class="carte rang-carte" onclick={() => (choisie = apres.id)}>
          <span class="corps"><span class="nom">{apres.titre}</span><span class="sous">{PAS[apres.pas]} · {rangLecon(donnees.lecons, apres)}</span></span>
          <span class="valeur">{apres.minutes} min</span>
        </button>
      {/if}
      {#if d}<div class="centre"><button type="button" class="lien" onclick={() => (edition = { lecon: null, pas: Math.min(5, pasEnCours(d)) })}>Nouvelle leçon</button></div>{/if}
    {:else}
      <p class="discret">Aucune leçon encore. Ajoute les tiennes : un titre, un passage, une question. Touche + sous un pas.</p>
    {/if}
  </div>

  <VoletLecon ouvert={edition !== null} lecon={edition?.lecon} pas={edition?.pas} onfermer={() => (edition = null)} ongarde={(l) => (choisie = l.id)} />
  <VoletRencontre ouvert={prevoir} disciple={d?.id} lecon={lecon?.id} {donnees} {auj} onfermer={() => (prevoir = false)} />
</Coque>

<style>
  g[role='button'] { cursor: pointer; }
  .forte { border-color: var(--moyen); display: flex !important; flex-direction: column; gap: 4px; }
  .titre-l { font-family: var(--serif); font-size: 24px; font-weight: 500; overflow-wrap: anywhere; }
</style>
