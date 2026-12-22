<script lang="ts">
  // Mon année de lecture en chiffres, et ma règle de lecteur.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { lecture } from '../depot.ts';
  import { chiffresDeLAnnee, duree, ecartObjectif, joursLus, jourCourt, serie, vitesse } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const an = $derived(auj.slice(0, 4));
  const l = $derived(lecture());
  const a = $derived(chiffresDeLAnnee(an, l.seances, l.livres.map((b) => b.finiLe), auj));
  const pagesHeure = $derived(vitesse(l.seances));
  const suite = $derived(serie(joursLus(l.seances), auj));
  const notes = $derived(l.notes.filter((n) => n.jour.startsWith(an)));
  const vecus = $derived(l.notes.filter((n) => n.vecu?.startsWith(an)).length);
  const max = $derived(Math.max(1, ...a.semaines.map((s) => s.pages)));
  const ecart = $derived(l.regle.livresParAn ? ecartObjectif(a.finis, l.regle.livresParAn, auj) : 0);
  const aRegle = $derived(!!(l.regle.minutes || l.regle.livresParAn || l.regle.moment || l.regle.principes.length));
  const chiffres = $derived([
    { v: a.finis, n: a.finis > 1 ? 'livres finis' : 'livre fini' },
    { v: a.pages.toLocaleString('fr-CA'), n: 'pages lues' },
    { v: a.secondes ? duree(a.secondes) : '0', n: 'de lecture' },
    { v: pagesHeure ? Math.round(pagesHeure) : '·', n: 'pages par heure' },
    { v: a.jours, n: a.jours > 1 ? 'jours de lecture' : 'jour de lecture' },
    { v: suite, n: suite > 1 ? 'jours de suite' : 'jour de suite' },
    { v: notes.length, n: notes.length > 1 ? 'notes gardées' : 'note gardée' },
    { v: vecus, n: vecus > 1 ? 'pas vécus' : 'pas vécu' }
  ]);
</script>

<Coque titre="Mesure." surtitre="Ma lecture en {an}" onglets={onglets('moi')}>
  <dl>
    {#each chiffres as c (c.n)}
      <div><dt>{c.n}</dt><dd>{c.v}</dd></div>
    {/each}
  </dl>

  <section class="bloc">
    <p class="rubrique">Pages par semaine</p>
    <div class="graphe" role="img" aria-label="Pages lues sur douze semaines : {a.semaines.map((s) => s.pages).join(', ')}">
      {#each a.semaines as s, i (s.lundi)}
        <span class="col"><span class="n">{s.pages || ''}</span><span class="b" class:ici={i === a.semaines.length - 1} style:height="{Math.round((s.pages / max) * 80)}px"></span></span>
      {/each}
    </div>
    <div class="entre discret"><span>{jourCourt(a.semaines[0].lundi)}</span><span>cette semaine</span></div>
  </section>

  <section class="bloc">
    <p class="rubrique">Ma règle de lecteur</p>
    <div class="filets">
      {#if l.regle.livresParAn}
        <p class="rang"><span>{l.regle.livresParAn} livres par an</span><span class:tu-es-ici={ecart < 0} class="discret">{ecart < 0 ? `${-ecart} de retard` : ecart > 0 ? `${ecart} d’avance` : 'à l’heure'}</span></p>
      {/if}
      {#if l.regle.minutes}<p class="rang"><span>{l.regle.minutes} minutes chaque jour</span></p>{/if}
      {#if l.regle.moment}<p class="rang"><span>{l.regle.moment}</span></p>{/if}
      {#each l.regle.principes as p, i (i)}<p class="rang"><span>{p}</span></p>{/each}
      <a class="rang" href="/lire/regle"><span>{aRegle ? 'Modifier ma règle' : 'Écrire ma règle'}</span><span class="fleche">→</span></a>
    </div>
  </section>
</Coque>

<style>
  dl { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); margin: 0; border-top: 1px solid var(--trait); }
  dl > div { display: flex; flex-direction: column-reverse; padding: 12px 0; border-bottom: 1px solid var(--trait); }
  dt { font-size: 13px; color: var(--gris); }
  dd { margin: 0; font-family: var(--serif); font-size: 32px; line-height: 1.15; }
  .graphe { display: flex; align-items: flex-end; gap: 6px; height: 104px; margin-top: 10px; border-bottom: 1px solid var(--trait); }
  .col { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .n { font-size: 10px; color: var(--gris); }
  .b { width: 100%; background: var(--encre); }
  .b.ici { background: var(--rouge); }
  .graphe + .entre { margin-top: 6px; font-size: 12px; }
  p.rang { margin: 0; }
</style>
