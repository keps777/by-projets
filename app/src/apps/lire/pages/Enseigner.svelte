<script lang="ts">
  // Enseigne-le en 5 minutes : un plan tiré de la synthèse et des notes, avec un minuteur pour répéter.
  import Coque from '../../commun/Coque.svelte';
  import { horloge } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { lecture, notesDuLivre } from '../depot.ts';
  import { minutesSecondes, planCinqMinutes, texteDuPlan } from '../logique.ts';

  let { id }: { id: string } = $props();
  const l = $derived(lecture());
  const livre = $derived(l.livres.find((b) => b.id === id));
  const plan = $derived(planCinqMinutes(livre?.titre ?? '', livre?.fiche.synthese ?? null, notesDuLivre(l, id), livre?.fiche.pourquoi ?? ''));
  let debut = $state<number | null>(null);
  const ecoule = $derived(debut === null ? 0 : Math.min(300, Math.max(0, Math.floor((horloge.maintenant - debut) / 1000))));
  const courante = $derived(debut === null ? -1 : plan.findIndex((p) => ecoule < p.a));

  async function partager() {
    const texte = texteDuPlan(livre?.titre ?? '', plan);
    try {
      if (navigator.share) await navigator.share({ text: texte });
      else { await navigator.clipboard.writeText(texte); dire('Plan copié'); }
    } catch { /* partage abandonné */ }
  }
</script>

<Coque titre="Enseigne." surtitre={livre?.titre ?? 'Livre introuvable'} retour="/lire/livre/{id}" ruban={false}
  secondaire={{ label: 'Partager le plan', onclick: () => void partager() }}
  action={{ label: debut === null ? 'Répéter en 5 minutes' : ecoule >= 300 ? 'Recommencer' : 'Arrêter', onclick: () => (debut = debut === null || ecoule >= 300 ? Date.now() : null) }}>
  {#if debut !== null}<p class="compte" role="timer">{ecoule >= 300 ? 'Terminé.' : minutesSecondes(300 - ecoule)}</p>{/if}
  {#if livre?.fiche.synthese?.pour}<p class="discret">Pour {livre.fiche.synthese.pour}.</p>{/if}
  <ol class="filets">
    {#each plan as p, i (i)}
      <li class:ici={i === courante} aria-current={i === courante ? 'step' : undefined}>
        <span class="heure">{minutesSecondes(p.de)}</span>
        <span class="corps"><span class="rubrique">{p.titre}</span><span class="texte">{p.texte}</span></span>
      </li>
    {/each}
  </ol>
  {#if !livre?.fiche.synthese}<a class="lien" href="/lire/synthese/{id}">Écrire d’abord la synthèse</a>{/if}
</Coque>

<style>
  ol { list-style: none; padding: 0; margin: 0; }
  li { display: flex; gap: 14px; padding: 14px 0; }
  .heure { flex: none; width: 36px; font-size: 13px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .corps { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .texte { font-family: var(--serif); font-size: 18px; line-height: 1.45; overflow-wrap: anywhere; }
  .ici .heure, .ici .rubrique { color: var(--rouge); font-weight: 700; }
  .compte { font-family: var(--serif); font-size: 56px; text-align: center; font-variant-numeric: tabular-nums; }
</style>
