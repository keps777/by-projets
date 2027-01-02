<script lang="ts">
  // Ce que je garde : les dates à retenir, ce qu'ils m'ont dit, les moments vécus et prévus.
  import Coque from '../../../commun/Coque.svelte';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import { chemin, sousTitre } from '../../chemin.ts';
  import Feuillet from '../../composants/Feuillet.svelte';
  import type { Saisir } from '../../composants/feuillet.ts';
  import FormDate from '../../composants/FormDate.svelte';
  import FormMoment from '../../composants/FormMoment.svelte';
  import Rang from '../../composants/Rang.svelte';
  import { dits } from '../../depot.ts';
  import { dansCombien, echeances, jourEnMots } from '../../logique.ts';
  import { dates, moments, TITRE_PARENTS, vivre } from '../../magasin.ts';
  import type { Date_, Moment } from '../../modele.ts';
  import { onglets } from '../../onglets.ts';
  import { ideesDeDates, nomParent, suivis, titreDesMots } from '../../parents.ts';
  import { familleDesParents } from '../../parents-depot.ts';
  import { saisirDit } from './saisies.ts';

  const auj = $derived(aujourdhui());
  const famille = $derived(familleDesParents());
  const les = $derived(suivis(famille));
  const lesDates = $derived(echeances(dates(), auj));
  const paroles = $derived(dits.tous().sort((a, b) => b.jour.localeCompare(a.jour)));
  // Les vécus du plus récent au plus ancien, après ce qui vient.
  const pas = $derived(chemin(moments(), auj));
  const vus = $derived([...pas.filter((p) => p.etat !== 'vecu'), ...pas.filter((p) => p.etat === 'vecu').reverse()]);
  let date = $state<Date_ | 'nouveau' | null>(null), moment = $state<Moment | 'nouveau' | null>(null), saisie = $state<Saisir | null>(null);
  let tout = $state(false);
  const avec = $derived(les.map((q) => ({ v: q, nom: nomParent(famille, q) })));
</script>

<Coque relief surtitre={TITRE_PARENTS} titre="Souvenirs" action={{ label: `Noter ${titreDesMots(famille).replace(/^C/, 'c')}`, onclick: () => (saisie = saisirDit(famille)) }} onglets={onglets('souvenirs')}>
  <h2>Dates à retenir</h2>
  <section class="epaisse" aria-label="Dates à retenir">
    {#each lesDates as e (e.date.id)}
      <div class:passee={e.passee}><Rang texte={e.date.titre} petit={[jourEnMots(e.le, auj), e.date.geste].filter(Boolean).join(' · ')}
        etiquette={e.passee ? '' : dansCombien(e.le, auj)} onouvrir={() => (date = e.date)} /></div>
    {/each}
    <button type="button" class="bt-ajout" onclick={() => (date = 'nouveau')}>+ Ajouter une date</button>
  </section>

  <h2>{titreDesMots(famille)}</h2>
  <section class="epaisse" aria-label={titreDesMots(famille)}>
    {#each tout ? paroles : paroles.slice(0, 4) as d (d.id)}
      <Rang texte={`« ${d.texte} »`} petit={[jourEnMots(d.jour, auj), d.qui ? nomParent(famille, d.qui) : ''].filter(Boolean).join(' · ')} onouvrir={() => (saisie = saisirDit(famille, d))} />
    {/each}
    <button type="button" class="bt-ajout" onclick={() => (saisie = saisirDit(famille))}>+ Noter des mots</button>
  </section>
  {#if paroles.length > 4}<div class="liens"><button type="button" class="lien" onclick={() => (tout = !tout)}>{tout ? 'Voir moins' : 'Voir tout'}</button></div>{/if}

  <h2>Moments</h2>
  <section class="epaisse" aria-label="Moments">
    {#each vus as p (p.moment.id)}
      <Rang texte={p.moment.titre} petit={[sousTitre(p, auj), p.moment.qui ? nomParent(famille, p.moment.qui) : '', p.moment.appris].filter(Boolean).join(' · ')}
        etiquette={p.etat === 'vecu' ? '' : !p.moment.jour || p.moment.jour <= auj ? 'C’est vécu' : 'Prévu'}
        onetiquette={p.etat !== 'vecu' && (!p.moment.jour || p.moment.jour <= auj) ? () => vivre(p.moment.id) : undefined}
        onouvrir={() => (moment = p.moment)} />
    {/each}
    <button type="button" class="bt-ajout" onclick={() => (moment = 'nouveau')}>+ Ajouter un moment</button>
  </section>
</Coque>

<FormDate {date} idees={ideesDeDates(famille)} onfermer={() => (date = null)} />
<FormMoment {moment} {avec} onfermer={() => (moment = null)} />
<Feuillet {saisie} onfermer={() => (saisie = null)} />
