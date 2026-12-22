<script lang="ts">
  // Mes projets de lecture : une série de livres, à un rythme choisi.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import Barre from '../composants/Barre.svelte';
  import { lecture, titreDe } from '../depot.ts';
  import { creneauActuel, creneaux, jourDit } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  const auj = $derived(aujourdhui());
  const l = $derived(lecture());
  const projets = $derived.by(() => {
    const finis = new Set(l.livres.filter((b) => b.statut === 'fini').map((b) => b.id));
    return l.projets.map((p) => {
      const c = creneaux(p, (r) => finis.has(r), auj);
      return { p, faits: c.filter((x) => x.etat === 'fait').length, retard: c.filter((x) => x.etat === 'retard').length, actuel: creneauActuel(c), fin: c.at(-1)?.fin ?? p.debut };
    });
  });
</script>

<Coque titre="Avance." surtitre="Projets de lecture" action={{ label: 'Nouveau projet', onclick: () => routeur.aller('/lire/projet/nouveau') }} onglets={onglets('projets')}>
  <div class="filets">
    {#each projets as x (x.p.id)}
      <a class="rang projet" href="/lire/projet/{x.p.id}">
        <span class="gauche">
          <span class="titre">{x.p.titre}</span>
          <span class="discret">{x.faits} sur {x.p.livres.length} livres · jusqu’au {jourDit(x.fin, auj)}{#if x.retard}{' · '}<span class="tu-es-ici">{x.retard} en retard</span>{/if}</span>
          {#if x.actuel}<span class="discret">Maintenant : {x.actuel.ref ? titreDe(l, x.actuel.ref) : 'livre à choisir'}</span>{:else}<span class="discret">Projet accompli.</span>{/if}
          <Barre valeur={x.faits} total={x.p.livres.length} nom="Avancement de {x.p.titre}" />
        </span>
        <span class="fleche">→</span>
      </a>
    {/each}
  </div>
  {#if !projets.length}<p class="discret">Un projet, c’est une série de livres autour d’un sujet, avec un rythme : tant de livres, un toutes les tant de semaines. L’application te dit lequel lire et si tu es à l’heure.</p>{/if}
</Coque>
