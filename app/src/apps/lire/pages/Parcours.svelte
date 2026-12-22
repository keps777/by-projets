<script lang="ts">
  // Mon année de lecture : la pile des livres finis, les chiffres, semaine après semaine, et ma règle.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Carte from '../composants/Carte.svelte';
  import Pile from '../composants/Pile.svelte';
  import { lecture, objectifDe } from '../depot.ts';
  import { chiffresDeLAnnee, duree, ecartObjectif, joursLus, jourCourt, serie, vitesse } from '../logique.ts';
  import { semainesLues } from '../vues.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const an = $derived(auj.slice(0, 4));
  const suivant = $derived(String(Number(an) + 1));
  const l = $derived(lecture());
  const a = $derived(chiffresDeLAnnee(an, l.seances, l.livres.map((b) => b.finiLe), auj));
  const finis = $derived(l.livres.filter((b) => b.finiLe?.startsWith(an)).sort((x, y) => (y.finiLe ?? '').localeCompare(x.finiLe ?? '')));
  const pagesHeure = $derived(vitesse(l.seances));
  const lusJours = $derived(joursLus(l.seances));
  const suite = $derived(serie(lusJours, auj));
  const semaines = $derived(semainesLues(lusJours, auj));
  const notes = $derived(l.notes.filter((n) => n.jour.startsWith(an)).length);
  const vecus = $derived(l.notes.filter((n) => n.vecu?.startsWith(an)).length);
  const max = $derived(Math.max(1, ...a.semaines.map((s) => s.pages)));
  const objectif = $derived(objectifDe(l.regle, an));
  const ecart = $derived(objectif ? ecartObjectif(a.finis, objectif, auj) : 0);
  const aRegle = $derived(!!(l.regle.minutes || objectif || l.regle.moment || l.regle.principes.length));
  const resume = $derived([objectif ? `${objectif} livres` : '', l.regle.minutes ? `${l.regle.minutes} min${l.regle.moment ? ` · ${l.regle.moment}` : ' par jour'}` : l.regle.moment].filter(Boolean).join(' · '));
  const decembre = $derived(auj.slice(5, 7) === '12');
  const chiffres = $derived([
    { v: a.pages.toLocaleString('fr-CA'), n: a.pages > 1 ? 'pages' : 'page' },
    { v: a.secondes ? duree(a.secondes) : '0', n: 'de lecture' },
    { v: pagesHeure ? String(Math.round(pagesHeure)) : '·', n: 'pages / h' },
    { v: `${suite} j`, n: 'de suite' },
    { v: String(vecus), n: 'pas vécus' }
  ]);
</script>

<Coque titre="{a.finis} {a.finis > 1 ? 'livres lus' : 'livre lu'}" surtitre={an} onglets={onglets('parcours')} ruban={false}
  action={{ label: decembre ? `Choisir mon cap ${suivant}` : aRegle ? 'Modifier ma règle' : 'Écrire ma règle', onclick: () => routeur.aller(decembre ? `/lire/regle?cap=${suivant}` : '/lire/regle') }}>
  <div class="haut">
    <Pile livres={finis} />
    <dl>
      {#each chiffres as c (c.n)}<div><dt>{c.n}</dt><dd>{c.v}</dd></div>{/each}
    </dl>
  </div>

  <section class="bloc">
    <p class="rubrique">Semaine après semaine</p>
    <div class="annee" role="img" aria-label="52 semaines, {semaines.filter((s) => s.jours).length} avec de la lecture">
      {#each semaines as s (s.lundi)}<span class={s.etat}></span>{/each}
    </div>
    <p class="legende">Blanc : 4 jours lus ou plus. {a.jours} {a.jours > 1 ? 'jours lus' : 'jour lu'} en {an} · {notes} {notes > 1 ? 'notes gardées' : 'note gardée'}.</p>
  </section>

  <div class="l-pile regle">
    <Carte href="/lire/regle" signe="✎" sur="Ma règle de lecteur" titre={resume || (aRegle ? 'Mes principes' : 'Écrire ma règle')} nom="{aRegle ? 'Modifier' : 'Écrire'} ma règle{resume ? ` : ${resume}` : ''}">
      {#snippet droite()}{#if objectif}<strong>{a.finis} / {objectif}</strong>{:else}<span class="l-chevron" aria-hidden="true">›</span>{/if}{/snippet}
    </Carte>
    {#if objectif}<p class="discret" class:tu-es-ici={ecart < 0}>{ecart < 0 ? `${-ecart} de retard` : ecart > 0 ? `${ecart} d’avance` : 'À l’heure'} sur {objectif} livres en {an}.</p>{/if}
    {#if l.regle.principes.length}<ul>{#each l.regle.principes as p, i (i)}<li>{p}</li>{/each}</ul>{/if}
    {#if l.regle.caps?.[suivant]}<p class="discret">Cap {suivant} : {l.regle.caps[suivant]} livres.</p>{/if}
  </div>

  {#if a.semaines.some((s) => s.pages)}
  <section class="bloc">
    <p class="rubrique">Pages par semaine</p>
    <div class="graphe" role="img" aria-label="Pages lues sur douze semaines : {a.semaines.map((s) => s.pages).join(', ')}">
      {#each a.semaines as s, i (s.lundi)}
        <span class="col"><span class="n">{s.pages || ''}</span><span class="b" class:ici={i === a.semaines.length - 1} style:height="{Math.round((s.pages / max) * 80)}px"></span></span>
      {/each}
    </div>
    <div class="entre legende"><span>{jourCourt(a.semaines[0].lundi)}</span><span>cette semaine</span></div>
  </section>
  {/if}
</Coque>

<style>
  .haut { display: flex; align-items: flex-end; gap: 16px; }
  dl { flex: none; width: 88px; margin: 0; display: flex; flex-direction: column; gap: 10px; }
  dl > div { display: flex; flex-direction: column-reverse; }
  dt { font-size: 12px; color: var(--gris); }
  dd { margin: 0; font-family: var(--serif); font-size: 26px; line-height: 1.1; white-space: nowrap; }
  .annee { display: grid; grid-template-columns: repeat(13, minmax(0, 1fr)); gap: 5px; }
  .annee span { aspect-ratio: 1; border-radius: 3px; border: 1px solid var(--trait); }
  .annee .entamee { background: var(--milieu); border-color: var(--milieu); }
  .annee .pleine { background: var(--encre); border-color: var(--encre); }
  .annee .ici { background: var(--rouge); border-color: var(--rouge); }
  .legende { margin: 8px 0 0; font-size: 12px; color: var(--gris); }
  .regle { margin-top: 18px; }
  .regle p { margin: 0; }
  ul { margin: 0; padding-left: 20px; font-family: var(--serif); font-size: 17px; line-height: 1.5; }
  .graphe { display: flex; align-items: flex-end; gap: 6px; height: 104px; margin-top: 10px; border-bottom: 1px solid var(--trait); }
  .col { flex: 1; min-width: 0; display: flex; flex-direction: column; align-items: center; gap: 4px; }
  .n { font-size: 10px; color: var(--gris); }
  .b { width: 100%; background: var(--encre); }
  .b.ici { background: var(--rouge); }
</style>
