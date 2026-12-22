<script lang="ts">
  // Faire grandir : une frise de cinq mois et l'avancement de chaque projet (spec §32).
  import Coque from '../../commun/Coque.svelte';
  import VoletProjet from '../composants/VoletProjet.svelte';
  import type { Donnees, Projet } from '../modele.ts';
  import { abscisse, avancement, moisDeLaFrise } from '../graphes.ts';
  import { MOIS_COURTS, court } from '../dates.ts';
  import { onglets } from '../onglets.ts';

  let { donnees, auj }: { donnees: Donnees; auj: string } = $props();

  const L = 392, RANG = 104;
  const mois = $derived(moisDeLaFrise(auj));
  const projets = $derived([...donnees.projets].sort((a, b) => a.debut.localeCompare(b.debut)));
  const surFrise = $derived(projets.filter((p) => p.fin >= `${mois[0]}-01` && p.debut.slice(0, 7) <= mois[mois.length - 1]));
  const hauteur = $derived(Math.max(3, surFrise.length) * RANG + 40);
  const aujX = $derived(abscisse(mois, auj, L));
  const unJour = (p: Projet) => p.debut === p.fin;
  const barre = (p: Projet) => { const x = abscisse(mois, p.debut, L); const w = Math.max(48, abscisse(mois, p.fin, L) - x); return { x: Math.min(x, L - w - 1), w }; };
  const points = (p: Projet) => Math.min(8, p.total);
  const sous = (p: Projet) => p.detail || (p.total ? `${p.faites} séance${p.faites > 1 ? 's' : ''} sur ${p.total}` : unJour(p) ? court(p.debut, auj) : `${court(p.debut, auj)} → ${court(p.fin, auj)}`);
  const coupe = (t: string) => (t.length > 34 ? `${t.slice(0, 33)}…` : t);

  let edition = $state<{ projet: Projet | null } | null>(null);
</script>

<Coque titre="Faire grandir" surtitre="Projets" action={{ label: 'Nouveau projet', onclick: () => (edition = { projet: null }) }} onglets={onglets('projets')}>
  <div class="fd">
    <svg viewBox={`0 0 ${L} ${hauteur}`} role="img" aria-label={`Frise des projets, de ${MOIS_COURTS[Number(mois[0].slice(5)) - 1]} à ${MOIS_COURTS[Number(mois[4].slice(5)) - 1]}`}>
      {#each mois as m, i (m)}
        <path d={`M${i * (L / 5) + 0.5} 28V${hauteur}`} stroke="var(--cadre)" />
        <text x={(i + 0.5) * (L / 5)} y="14" text-anchor="middle" font-size="13" font-weight="600" fill="var(--gris)">{MOIS_COURTS[Number(m.slice(5)) - 1]}</text>
      {/each}
      <path d={`M${aujX} 28V${hauteur}`} stroke="var(--rouge)" stroke-width="2" />
      <circle cx={aujX} cy="30" r="6" fill="var(--rouge)" />
      {#each surFrise as p, i (p.id)}
        {@const y = 40 + i * RANG}
        {@const b = barre(p)}
        {@const x = abscisse(mois, p.debut, L)}
        <text class="t" x={x > 196 ? Math.min(L, b.x + b.w) : Math.max(6, b.x)} y={y + 30} text-anchor={x > 196 ? 'end' : 'start'} font-size="20" fill="var(--encre)">{coupe(p.nom)}</text>
        {#if unJour(p)}
          {@const cx = Math.max(18, Math.min(L - 18, x))}
          <rect x={cx - 17} y={y + 46} width="34" height="34" rx="9" fill={p.fin < auj ? 'var(--encre)' : 'var(--papier)'} stroke="var(--encre)" stroke-width="2" />
          <text x={cx} y={y + 98} text-anchor="middle" font-size="13" fill="var(--gris)">{court(p.debut, auj)}</text>
        {:else}
          <rect x={b.x} y={y + 46} width={b.w} height="34" rx="17" fill="var(--cadre)" stroke="var(--moyen)" />
          {#each Array.from({ length: points(p) }, (_, k) => k) as k (k)}
            {@const px = b.x + 17 + (points(p) > 1 ? (k * (b.w - 34)) / (points(p) - 1) : 0)}
            {#if k < Math.round((p.faites / p.total) * points(p))}<circle cx={px} cy={y + 63} r="7" fill="var(--encre)" />{:else}<circle cx={px} cy={y + 63} r="5" fill="var(--moyen)" />{/if}
          {/each}
        {/if}
      {/each}
    </svg>

    {#if !projets.length}<p class="discret">Aucun projet. Un groupe de formation, une retraite, une première rencontre de ton disciple avec le sien…</p>{/if}
    <ul>
      {#each projets as p (p.id)}
        {@const v = avancement(p, auj)}
        <li>
          <button type="button" class="carte rang-carte" onclick={() => (edition = { projet: p })}>
            <svg class="rond" viewBox="0 0 52 52" aria-hidden="true">
              <circle cx="26" cy="26" r="21" fill="none" stroke="var(--trait)" stroke-width="7" />
              {#if v > 0}<circle cx="26" cy="26" r="21" fill="none" stroke="var(--encre)" stroke-width="7" stroke-linecap="round" stroke-dasharray={`${v * 131.95} 131.95`} transform="rotate(-90 26 26)" />{/if}
            </svg>
            <span class="corps"><span class="nom serif-titre">{p.nom}</span><span class="sous">{sous(p)}</span></span>
            {#if p.total}<span class="valeur">{Math.round(v * 100)} %</span>{/if}
          </button>
        </li>
      {/each}
    </ul>
  </div>
  <VoletProjet ouvert={edition !== null} projet={edition?.projet} {auj} onfermer={() => (edition = null)} />
</Coque>

<style>
  .rang-carte svg.rond { width: 52px; height: 52px; flex: none; }
  .nom.serif-titre { font-size: 20px; font-weight: 500; }
</style>
