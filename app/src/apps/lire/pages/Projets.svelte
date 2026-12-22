<script lang="ts">
  // Mes projets de lecture : le défi en vedette sur son étagère, les autres avec leur anneau.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Anneau from '../composants/Anneau.svelte';
  import { lecture } from '../depot.ts';
  import { creneauActuel, creneaux, duree, jourDit, joursLus, serie, type Creneau } from '../logique.ts';
  import { defiEnVedette, semaineDuProjet } from '../vues.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const l = $derived(lecture());
  const projets = $derived.by(() => {
    const finis = new Set(l.livres.filter((b) => b.statut === 'fini').map((b) => b.id));
    return l.projets.map((p) => {
      const c = creneaux(p, (r) => finis.has(r), auj);
      return { p, c, faits: c.filter((x) => x.etat === 'fait').length, retard: c.filter((x) => x.etat === 'retard').length, fin: c.at(-1)?.fin ?? p.debut };
    });
  });
  const defi = $derived(defiEnVedette(projets));
  const autres = $derived(projets.filter((x) => x !== defi));
  const actuel = $derived(defi ? creneauActuel(defi.c) : null);
  const semaine = $derived(defi ? semaineDuProjet(defi.p, auj) : null);
  const surtitre = $derived(!defi || !semaine ? 'Projets de lecture'
    : !semaine.n ? `Défi · commence le ${jourDit(defi.p.debut, auj)}` : `Défi · semaine ${semaine.n} sur ${semaine.sur}`);
  const rangees = $derived.by(() => {
    const c: Creneau[] = defi?.c ?? [];
    return Array.from({ length: Math.ceil(c.length / 12) }, (_, i) => c.slice(i * 12, i * 12 + 12));
  });
  const luAuj = $derived(l.seances.reduce((t, s) => t + (s.jour === auj ? s.temps : 0), 0));
  const suite = $derived(serie(joursLus(l.seances), auj));
</script>

<Coque titre={defi?.p.titre ?? (projets.length ? 'Accompli.' : 'Avance.')} {surtitre} action={{ label: 'Nouveau projet', onclick: () => routeur.aller('/lire/projet/nouveau') }} onglets={onglets('projets')} ruban={false}>
  {#if (defi?.p.titre.length ?? 0) > 16}<span class="titre-long" hidden></span>{/if}
  {#if defi}
    <a class="defi" href="/lire/projet/{defi.p.id}" aria-label="{defi.p.titre} : {defi.faits} sur {defi.p.livres.length} livres lus{defi.retard ? `, ${defi.retard} en retard` : ''}">
      {#each rangees as r, k (k)}
        <span class="rangee">
          {#each r as c (c.i)}
            <span class="dos {c.etat}" class:ici={c.i === actuel?.i} style:height="{86 + ((c.i * 7) % 12)}px">
              {#if c.i === actuel?.i}<span class="signet-dos" aria-hidden="true"></span>{/if}{c.i + 1}
            </span>
          {/each}
          {#each Array(12 - r.length) as _, i (i)}<span class="trou"></span>{/each}
        </span>
      {/each}
    </a>
  {/if}

  <div class="l-pile">
    {#each autres as x (x.p.id)}
      <Anneau href="/lire/projet/{x.p.id}" titre={x.p.titre} pct={Math.round((x.faits / Math.max(1, x.p.livres.length)) * 100)}
        sous="{x.p.livres.length} {x.p.livres.length > 1 ? 'livres' : 'livre'} · {x.retard ? `${x.retard} en retard` : `avant le ${jourDit(x.fin, auj)}`}" />
    {/each}
    {#if l.regle.minutes}
      <Anneau href="/lire/regle" titre="{l.regle.minutes} minutes par jour" pct={Math.round((luAuj / (l.regle.minutes * 60)) * 100)}
        sous="{luAuj ? duree(luAuj) : '0 min'} aujourd’hui · série de {suite} j" />
    {/if}
  </div>
  {#if !projets.length}<p class="discret vide">Un projet, c’est une série de livres autour d’un sujet, avec un rythme : tant de livres, un toutes les tant de semaines. L’application te dit lequel lire et si tu es à l’heure.</p>{/if}
</Coque>

<style>
  .defi { display: block; text-decoration: none; margin: -4px 0 22px; color: var(--encre); }
  .rangee { display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); align-items: end; gap: 4px; padding: 16px 6px 0; border-bottom: 12px solid var(--trait); box-shadow: inset 0 -2px 0 var(--milieu); }
  .dos { position: relative; box-sizing: border-box; display: flex; align-items: flex-end; justify-content: center; padding-bottom: 8px; border-radius: 4px 4px 0 0; border: 1px dashed var(--milieu); font-size: 11px; font-weight: 700; color: var(--gris); }
  .fait { border: 1px solid var(--encre); background: var(--encre); color: var(--papier); }
  .retard { border-style: solid; }
  .ici { border: 2px solid var(--encre); background: var(--trait); color: var(--encre); }
  .signet-dos { position: absolute; top: -18px; left: 50%; margin-left: -6px; width: 12px; height: 30px; background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 76%, 0 100%); }
  .vide { margin-top: 12px; }
</style>
