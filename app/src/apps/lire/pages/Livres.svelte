<script lang="ts">
  // La bibliothèque : des étagères, puis les livres à lire, finis, à relire, prêtés.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { normaliser } from '../../../data/catalogue-livres.ts';
  import { ecartJours } from '@core/dates.ts';
  import Carte from '../composants/Carte.svelte';
  import Etagere from '../composants/Etagere.svelte';
  import { enCours, lecture, majFicheLivre, majSouhait, type LivreVu, type Pret, type SouhaitVu } from '../depot.ts';
  import { jourCourt } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  interface Ligne { id: string; titre: string; sous: string }
  const auj = $derived(aujourdhui());
  const an = $derived(auj.slice(0, 4));
  const l = $derived(lecture());
  const cours = $derived(enCours(l));
  const cote = $derived(l.livres.filter((b) => b.statut === 'cote'));
  const finis = $derived(l.livres.filter((b) => b.statut === 'fini').sort((a, b) => (b.finiLe ?? '').localeCompare(a.finiLe ?? '')));
  const finisAn = $derived(finis.filter((b) => b.finiLe?.startsWith(an)));
  const finisAvant = $derived(finis.filter((b) => !b.finiLe?.startsWith(an)));
  const relire = $derived(l.livres.filter((b) => b.fiche.aRelire));
  const pretDe = (b: LivreVu | SouhaitVu): Pret | null | undefined => ('fiche' in b ? b.fiche.pret : b.pret);
  const pretes = $derived([...l.livres, ...l.souhaits].filter((b) => pretDe(b)));
  const nombre = $derived(l.livres.length + l.souhaits.length);

  const avec = (...x: (string | false | null | undefined)[]) => x.filter(Boolean).join(' · ');
  const pages = (b: { page: number; total: number | null }) => (b.total ? `page ${b.page} sur ${b.total}` : `page ${b.page}`);
  const ligne = (b: LivreVu | SouhaitVu): Ligne => ({
    id: b.id, titre: b.titre,
    sous: !('fiche' in b) ? avec(b.auteur, b.total ? `${b.total} pages` : 'à lire')
      : b.statut === 'fini' ? avec(b.auteur, b.finiLe ? `fini le ${jourCourt(b.finiLe)}` : `${b.total} pages`)
      : avec(b.auteur, b.statut === 'cote' && 'mis de côté', pages(b))
  });
  const listes = $derived({
    lire: [...cote, ...l.souhaits].map(ligne),
    finis: finis.map(ligne),
    relire: relire.map(ligne),
    pretes: pretes.map((b): Ligne => { const p = pretDe(b)!; return { id: b.id, titre: b.titre, sous: `chez ${p.a} depuis le ${jourCourt(p.le)}${p.retour ? ` · retour le ${jourCourt(p.retour)}` : ''}` }; })
  });
  const NOMS = { tous: 'Tous', lire: 'À lire', finis: 'Finis', relire: 'À relire', pretes: 'Prêtés' } as const;
  const VIDES = { lire: 'Rien en attente. Note ici les livres que tu veux lire : ils n’entrent au rapport que lorsque tu les commences.', finis: 'Aucun livre terminé.', relire: 'Marque « à relire » sur la fiche d’un livre qui mérite une seconde lecture.', pretes: 'Aucun livre prêté.' } as const;
  type Cle = keyof typeof NOMS;
  const vue = $derived<Cle>((routeur.params.get('v') as Cle) in NOMS ? (routeur.params.get('v') as Cle) : 'tous');
  let q = $state('');
  const cherche = $derived(q.trim() ? normaliser(q) : '');
  const source = $derived(vue === 'tous' ? [...cours, ...cote, ...l.souhaits, ...finis].map(ligne) : listes[vue]);
  const visibles = $derived(cherche ? source.filter((x) => normaliser(`${x.titre} ${x.sous}`).includes(cherche)) : source);
  const rendre = (b: LivreVu | SouhaitVu) => { if ('fiche' in b) majFicheLivre(b.id, { pret: null }); else majSouhait(b, { pret: null }); dire('Rendu'); };
</script>

<Coque titre={nombre ? `${nombre} ${nombre > 1 ? 'livres' : 'livre'} chez toi` : 'Ta bibliothèque.'} surtitre="Bibliothèque" retour="/lire" action={{ label: 'Ajouter un livre', onclick: () => routeur.aller('/lire/ajouter') }} onglets={onglets('auj')} ruban={false}>
  <div class="l-pilules" role="group" aria-label="Étagères">
    {#each Object.entries(NOMS) as [cle, nom] (cle)}
      <button type="button" class="l-pilule" aria-pressed={vue === cle} onclick={() => routeur.definir('v', cle === 'tous' ? null : cle)}>{nom}</button>
    {/each}
  </div>
  {#if source.length > 8}<input class="champ cherche" type="search" bind:value={q} placeholder="Chercher un titre ou un auteur" aria-label="Chercher un livre" />{/if}

  {#if vue === 'tous' && !cherche}
    {#if !nombre}<p class="discret vide">Ajoute les livres que tu as chez toi : ceux que tu lis, ceux que tu veux lire et ceux que tu as finis.</p>{/if}
    {#if cours.length || cote.length || l.souhaits.length}
      <Etagere titre="En cours et à lire" compte="{cours.length} + {cote.length + l.souhaits.length}"
        livres={[...cours.map((b, i) => ({ id: b.id, titre: b.titre, total: b.total, marque: i === 0 })), ...[...cote, ...l.souhaits].map((b) => ({ id: b.id, titre: b.titre, total: b.total }))]} />
    {/if}
    {#if finisAn.length}<Etagere titre="Finis en {an}" compte={String(finisAn.length)} livres={finisAn} />{/if}
    {#if finisAvant.length}<Etagere titre="Finis avant" compte={String(finisAvant.length)} livres={finisAvant} />{/if}
    <div class="l-pile bloc">
      {#each pretes as b (b.id)}
        {@const p = pretDe(b)!}
        <Carte signe={p.a.slice(0, 1).toUpperCase()} sur="Chez {p.a} · {ecartJours(p.le, auj)} {ecartJours(p.le, auj) > 1 ? 'jours' : 'jour'}" titre={b.titre}>
          {#snippet droite()}<button type="button" class="lien" onclick={() => rendre(b)}>Rendu ?</button>{/snippet}
        </Carte>
      {/each}
      {#each relire as b (b.id)}<Carte href="/lire/livre/{b.id}" signe="↻" sur="À relire" titre={b.titre} />{/each}
    </div>
  {:else}
    <div class="l-pile liste">
      {#each visibles as x (x.id)}<Carte href="/lire/livre/{x.id}" signe="▯" sur={x.sous} titre={x.titre} />{/each}
    </div>
    {#if !visibles.length}<p class="discret">{cherche ? 'Aucun livre ne correspond.' : vue !== 'tous' ? VIDES[vue] : ''}</p>{/if}
  {/if}
</Coque>

<style>
  .cherche { margin-top: 14px; }
  .liste { margin-top: 16px; }
  .vide { margin-top: 18px; }
</style>
