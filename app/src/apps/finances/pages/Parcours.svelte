<script lang="ts">
  // La route jusqu'à la dernière échéance, au rythme actuel.
  import { dernierDuMois, moisDe } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import Bloc from '../composants/Bloc.svelte';
  import { vue } from '../etat.svelte.ts';
  import { auDollar, court, dollars } from '../logique/argent.ts';
  import { moisAnnee, moisCourt } from '../logique/dates.ts';
  import { etapes, totalPrevu } from '../logique/objectifs.ts';
  import { phraseObjectif } from '../objectif-texte.ts';
  import { paiesEntre } from '../logique/paie.ts';
  import { net } from '../logique/etat.ts';
  import { onglets } from '../onglets.ts';

  const r = $derived(vue.tout.reglages);
  const suivis = $derived(vue.objectifs.map((o) => ({ cible: o.cible, mis: o.mis, parPaie: o.aVerser })));
  const fin = $derived(vue.objectifs.map((o) => o.echeance).sort().at(-1) ?? null);
  const mois = $derived(fin && r ? etapes(moisDe(vue.jour), fin > moisDe(vue.jour) ? fin : moisDe(vue.jour)) : []);
  const totaux = $derived(mois.map((m, i) => (i === 0 || !r ? suivis.reduce((s, x) => s + x.mis, 0) : totalPrevu(suivis, r.ref, vue.depuis, dernierDuMois(m)))));
  const max = $derived(Math.max(1, ...totaux));
  const paies = $derived(fin && r ? paiesEntre(r.ref, vue.depuis, dernierDuMois(fin)).length : 0);
  const dernier = $derived(vue.tout.soldes.at(-1));
  const mis = $derived(vue.objectifs.reduce((s, o) => s + o.mis, 0));
  const largeur = $derived(Math.min(56, 372 / Math.max(1, mois.length) - 13));
</script>

<Coque titre={fin ? `La route vers ${fin.slice(0, 4)}` : 'Mon parcours'} surtitre={paies ? `${paies} paie${paies > 1 ? 's' : ''}` : 'Parcours'} onglets={onglets('parcours')}
  action={{ label: 'Voir mes objectifs', onclick: () => routeur.aller('/finances/projets') }}>
  {#if !mois.length}
    <p class="vide">La route apparaît avec ta paie et un premier objectif.</p>
    {#if !r}<a class="carte ligne" href="/finances/reglages"><span class="grand"><b>Enregistrer ma paie</b></span><span aria-hidden="true">›</span></a>{/if}
  {:else}
    <svg class="dessin" viewBox="0 0 392 380" role="img" aria-label={`Mis de côté prévu : ${mois.map((m, i) => `${moisAnnee(m)} ${dollars(auDollar(totaux[i]))}`).join(', ')}`}>
      {#each mois as m, i (m)}
        {@const x = 6 + i * (372 / mois.length)}
        {@const h = Math.max(8, (totaux[i] / max) * 270)}
        <Bloc {x} y={340 - h} w={largeur} {h} p={15} ton={i === 0 ? 'ici' : i === mois.length - 1 ? 'clair' : 'vide'} />
        <text class="serif-titre" x={x + largeur / 2 + 5} y={320 - h} font-size="15" text-anchor="middle" fill="var(--encre)">{court(totaux[i])}</text>
        <text x={x + largeur / 2} y="358" font-size="12" text-anchor="middle" fill="var(--gris)">{moisCourt(m)}</text>
        {#if i === 0 || m.slice(0, 4) !== mois[i - 1].slice(0, 4)}<text x={x + largeur / 2} y="376" font-size="12" font-weight="700" text-anchor="middle" fill="var(--encre)">{m.slice(0, 4)}</text>{/if}
        {#if i === mois.length - 1 && i > 0}<path d="M{x + largeur / 2 - 13} {300 - h}v-14l18 -14l18 14v14h-12v-11h-12v11z" fill="var(--encre)" />{/if}
      {/each}
    </svg>
    <div class="deux">
      <div class="carte"><span class="petit">À chaque paie</span><span class="somme">{dollars(suivis.reduce((s, x) => s + x.parPaie, 0))}</span></div>
      <div class="carte"><span class="petit">Déjà mis de côté</span><span class="somme">{dollars(mis)}</span></div>
    </div>
    {#each vue.objectifs as o (o.id)}
      <a class="carte" href="/finances/objectif/{o.id}">
        <b>{o.nom}</b>
        {#if o.proj}<span class="petit" class:retard={o.proj.etat === 'retard' || o.proj.etat === 'echu'}>{phraseObjectif(o.proj)}</span>{/if}
      </a>
    {/each}
  {/if}
  <a class="carte ligne" href="/finances/mois"><span class="grand"><b>Mon mois</b><span class="petit">Face au mois précédent</span></span><span aria-hidden="true">›</span></a>
  <a class="carte ligne" href="/finances/etat">
    <span class="grand"><b>Mon état</b><span class="petit">Ce que j’ai, ce que je dois</span></span>
    {#if dernier}<span class="somme">{dollars(net(dernier.courant, mis, dernier.dettes))}</span>{:else}<span aria-hidden="true">›</span>{/if}
  </a>
</Coque>

<style>
  .retard { color: var(--rouge); }
</style>
