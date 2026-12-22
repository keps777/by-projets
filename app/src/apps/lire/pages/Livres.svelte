<script lang="ts">
  // Mes livres : en cours, à lire, finis, à relire, prêtés.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { normaliser } from '../../../data/catalogue-livres.ts';
  import Barre from '../composants/Barre.svelte';
  import { enCours, lecture } from '../depot.ts';
  import { jourCourt } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  interface Ligne { id: string; titre: string; sous: string; page?: number; total?: number | null }
  const l = $derived(lecture());
  const listes = $derived.by(() => {
    const avec = (a: string, b: string) => [a, b].filter(Boolean).join(' · ');
    const pages = (b: { page: number; total: number | null }) => (b.total ? `page ${b.page} sur ${b.total}` : `page ${b.page}`);
    const finis = l.livres.filter((b) => b.statut === 'fini').sort((a, b) => (b.finiLe ?? '').localeCompare(a.finiLe ?? ''));
    const tous = [...l.livres, ...l.souhaits];
    return {
      cours: enCours(l).map((b): Ligne => ({ id: b.id, titre: b.titre, sous: avec(b.auteur, pages(b)), page: b.page, total: b.total })),
      lire: [
        ...l.livres.filter((b) => b.statut === 'cote').map((b): Ligne => ({ id: b.id, titre: b.titre, sous: avec(b.auteur, `mis de côté, ${pages(b)}`) })),
        ...l.souhaits.map((b): Ligne => ({ id: b.id, titre: b.titre, sous: avec(b.auteur, b.total ? `${b.total} pages` : '') }))
      ],
      finis: finis.map((b): Ligne => ({ id: b.id, titre: b.titre, sous: avec(b.auteur, b.finiLe ? `fini le ${jourCourt(b.finiLe)}` : `${b.total} pages`) })),
      relire: l.livres.filter((b) => b.fiche.aRelire).map((b): Ligne => ({ id: b.id, titre: b.titre, sous: b.auteur })),
      pretes: tous.filter((b) => ('fiche' in b ? b.fiche.pret : b.pret)).map((b): Ligne => {
        const p = ('fiche' in b ? b.fiche.pret : b.pret)!;
        return { id: b.id, titre: b.titre, sous: `chez ${p.a} depuis le ${jourCourt(p.le)}${p.retour ? ` · retour le ${jourCourt(p.retour)}` : ''}` };
      })
    };
  });
  const NOMS = { cours: 'En cours', lire: 'À lire', finis: 'Finis', relire: 'À relire', pretes: 'Prêtés' } as const;
  const VIDES = { cours: 'Aucun livre en cours.', lire: 'Rien en attente. Note ici les livres que tu veux lire : ils n’entrent au rapport que lorsque tu les commences.', finis: 'Aucun livre terminé.', relire: 'Marque « à relire » sur la fiche d’un livre qui mérite une seconde lecture.', pretes: 'Aucun livre prêté.' } as const;
  type Cle = keyof typeof NOMS;
  const vue = $derived<Cle>((routeur.params.get('v') as Cle) in NOMS ? (routeur.params.get('v') as Cle) : 'cours');
  let q = $state('');
  const visibles = $derived(q.trim() ? listes[vue].filter((x) => normaliser(`${x.titre} ${x.sous}`).includes(normaliser(q))) : listes[vue]);
</script>

<Coque titre="Choisis." surtitre="Mes livres" action={{ label: 'Ajouter un livre', onclick: () => routeur.aller('/lire/ajouter') }} onglets={onglets('livres')}>
  <div class="puces" role="group" aria-label="Étagères">
    {#each Object.entries(NOMS) as [cle, nom] (cle)}
      <button type="button" class="puce" aria-pressed={vue === cle} onclick={() => routeur.definir('v', cle)}>{nom} {listes[cle as Cle].length}</button>
    {/each}
  </div>
  {#if listes[vue].length > 8}<input class="champ cherche" type="search" bind:value={q} placeholder="Chercher un titre ou un auteur" aria-label="Chercher un livre" />{/if}
  <div class="filets liste">
    {#each visibles as x (x.id)}
      <a class="rang" href="/lire/livre/{x.id}">
        <span class="gauche">
          <span class="titre">{x.titre}</span>
          <span class="discret">{x.sous}</span>
          {#if x.total}<Barre valeur={x.page ?? 0} total={x.total} nom="Progression de {x.titre}" />{/if}
        </span>
        <span class="fleche">→</span>
      </a>
    {/each}
  </div>
  {#if !visibles.length}<p class="discret">{q ? 'Aucun livre ne correspond.' : VIDES[vue]}</p>{/if}
</Coque>

<style>
  .cherche { margin-top: 14px; }
  .liste { margin-top: 8px; }
</style>
