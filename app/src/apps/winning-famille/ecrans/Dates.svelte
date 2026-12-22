<script lang="ts">
  // 9. Les dates : être là.
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import Roue from '../dessins/Roue.svelte';
  import Rang from '../composants/Rang.svelte';
  import FormDate from '../composants/FormDate.svelte';
  import { aVenir } from '../logique.ts';
  import { moisCourt } from '../formats.ts';
  import type { Date_ } from '../modele.ts';
  import { dates, proches } from '../magasin.ts';
  import { onglets } from '../onglets.ts';

  const jour = $derived(aujourdhui());
  const noms = $derived(Object.fromEntries(proches().map((p) => [p.id, p.nom])));
  const venir = $derived(aVenir(dates(), jour));
  const passees = $derived(dates().filter((d) => !venir.some((e) => e.date.id === d.id)));
  let edite = $state<Date_ | 'nouveau' | null>(null);
  const court = (t: string) => (t.length > 18 ? t.slice(0, 17) + '…' : t);
  const sous = (d: Date_) => [noms[d.proche], d.geste].filter(Boolean).join(' · ') || 'Qu’y apporteras-tu ?';
</script>

<Coque titre="Sois là" surtitre="Les dates" retour="/winning-famille/parcours" onglets={onglets('parcours')}
  action={venir.length ? { label: `Préparer : ${court(venir[0].date.titre)}`, onclick: () => (edite = venir[0].date) } : { label: 'Ajouter une date', onclick: () => (edite = 'nouveau') }}
  secondaire={venir.length ? { label: 'Ajouter', onclick: () => (edite = 'nouveau') } : null}>
  <Roue {jour} dates={venir} {noms} />
  <div class="pile">
    {#each venir as e (e.date.id)}<Rang haut={String(Number(e.jour.slice(8)))} bas={moisCourt(e.jour)} titre={e.date.titre} sous={sous(e.date)} droite="" onclick={() => (edite = e.date)} />{/each}
    {#each passees as d (d.id)}<Rang haut={String(Number(d.jour.slice(8)))} bas={moisCourt(d.jour)} titre={d.titre} sous="Passée · {d.jour.slice(0, 4)}" droite="" onclick={() => (edite = d)} />{/each}
    {#if !venir.length && !passees.length}<p class="discret">Anniversaires, Noël, Pâques : note les jours où être là.</p>{/if}
  </div>
  <FormDate date={edite} onfermer={() => (edite = null)} />
</Coque>
