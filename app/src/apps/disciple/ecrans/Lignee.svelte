<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import VoletDisciple from '../composants/VoletDisciple.svelte';
  import type { Donnees } from '../modele.ts';
  import { arbre } from '../lignee.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj }: { donnees: Donnees; auj: string } = $props();

  const HAUT = 46, PAS_Y = 120;
  const a = $derived(arbre(donnees.disciples));
  const y = (gen: number) => HAUT + gen * PAS_Y;
  // La génération « à venir » : sous la première personne la plus loin de moi.
  const bout = $derived(a.noeuds.find((n) => n.gen === a.generations)!);
  const aVenir = $derived(a.generations < 3);
  const lignes = $derived(a.generations + (aVenir ? 1 : 0));
  const hauteur = $derived(y(lignes) + 36);
  const lien = (px: number, py: number, x: number, yy: number) => `M${px} ${py}C${px} ${py + (yy - py) * 0.55} ${x} ${py + (yy - py) * 0.35} ${x} ${yy}`;
  const coupe = (t: string) => (t.length > 9 ? `${t.slice(0, 8)}…` : t);

  let ajout = $state(false);
  let parent = $state<string | null>(null);
  const ajouter = (p: string | null) => { parent = p; ajout = true; };
  const ouvrir = (e: MouseEvent | KeyboardEvent, id: string) => {
    if (e instanceof KeyboardEvent && e.key !== 'Enter') return;
    e.preventDefault();
    routeur.aller(`/disciple/d/${id}`);
  };
</script>

<Coque titre="Ma lignée" retour="/disciple" action={{ label: 'Ajouter un disciple', onclick: () => ajouter(null) }} onglets={onglets(null)}>
  <div class="fd">
    <div class="defilant">
      <svg viewBox={`0 0 ${a.largeur} ${hauteur}`} style:width={a.largeur > 392 ? `${a.largeur}px` : '100%'} role="group" aria-label="Ma lignée">
        {#each Array.from({ length: lignes + 1 }, (_, i) => i) as g (g)}
          <text x="0" y={y(g) + 4} font-size="12" font-weight="600" fill="var(--gris)">{g === 0 ? 'TOI' : g === 1 ? '1re' : `${g}e`}</text>
          {#if g < lignes}<path d={`M0 ${y(g) + 60}H${a.largeur}`} stroke="var(--cadre)" />{/if}
        {/each}
        {#each a.noeuds.filter((n) => n.gen > 0) as n (n.id)}
          <path d={lien(n.parentX!, y(n.gen - 1) + (n.gen === 1 ? 34 : 29), n.x, y(n.gen) - 29)} fill="none" stroke="var(--moyen)" stroke-width="2.5" />
        {/each}
        {#if aVenir}
          <path d={`M${bout.x} ${y(bout.gen) + (bout.gen ? 54 : 36)}V${y(bout.gen + 1) - 24}`} stroke="var(--moyen)" stroke-width="2" stroke-dasharray="3 6" />
          <a href={`/disciple/lignee`} aria-label={bout.id ? `Ajouter quelqu’un qu’accompagne ${bout.prenom}` : 'Ajouter une première personne'} onclick={(e) => { e.preventDefault(); ajouter(bout.id); }}>
            <circle cx={bout.x} cy={y(bout.gen + 1)} r="24" fill="var(--papier)" stroke="var(--moyen)" stroke-width="1.5" stroke-dasharray="3 6" />
            <text class="t" x={bout.x} y={y(bout.gen + 1) + 8} text-anchor="middle" font-size="24" fill="var(--gris)">+</text>
          </a>
          <text x={bout.x + 36} y={y(bout.gen + 1) + 5} font-size="13" fill="var(--gris)">à venir</text>
        {/if}
        <circle cx={a.noeuds[0].x} cy={y(0)} r="36" fill="var(--encre)" />
        <text class="t" x={a.noeuds[0].x} y={y(0) + 8} text-anchor="middle" font-size="22" fill="var(--papier)">Moi</text>
        <circle cx={a.noeuds[0].x + 27} cy={y(0) - 25} r="9" fill="var(--rouge)" stroke="var(--papier)" stroke-width="3" />
        {#each a.noeuds.filter((n) => n.gen > 0) as n (n.id)}
          <a href={`/disciple/d/${n.id}`} aria-label={n.prenom} onclick={(e) => ouvrir(e, n.id!)}>
            <circle cx={n.x} cy={y(n.gen)} r={n.gen === 1 ? 29 : 26} fill={n.gen === 1 ? 'var(--cadre)' : 'var(--papier)'} stroke={n.gen === 1 ? 'var(--encre)' : 'var(--moyen)'} stroke-width="2" />
            <text class="t" x={n.x} y={y(n.gen) + 8} text-anchor="middle" font-size="23" fill="var(--encre)">{n.prenom.charAt(0).toUpperCase()}</text>
            <rect x={n.x - 34} y={y(n.gen) + 34} width="68" height="20" rx="6" fill="var(--papier)" />
            <text x={n.x} y={y(n.gen) + 48} text-anchor="middle" font-size="13" fill="var(--encre)">{coupe(n.prenom)}</text>
          </a>
        {/each}
      </svg>
    </div>

    {#if !donnees.disciples.length}<p class="discret">Personne encore. La première génération commence avec une personne.</p>{/if}

    <div class="carte">
      <p class="ecriture">« Et ce que tu as entendu de moi en présence de beaucoup de témoins, confie-le à des hommes fidèles, qui soient capables de l’enseigner aussi à d’autres. »</p>
      <p class="sous ref">2 Timothée 2:2 · Louis Segond 1910</p>
    </div>
  </div>

  <VoletDisciple ouvert={ajout} {parent} {donnees} {auj} onfermer={() => (ajout = false)} />
</Coque>

<style>
  .defilant { overflow-x: auto; flex: none; }
  .defilant svg { display: block; max-width: none; }
  p { margin: 0; }
  .ref { margin-top: 10px; font-size: 13px; color: var(--gris); }
  a { cursor: pointer; }
</style>
