<script lang="ts">
  // Enseigne-le en 5 minutes : la roue, la phrase, trois idées, un acte, puis le plan minuté et la répétition.
  import Coque from '../../commun/Coque.svelte';
  import { horloge } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Roue from '../composants/Roue.svelte';
  import { lecture, notesDuLivre } from '../depot.ts';
  import { minutesSecondes, planCinqMinutes, texteDuPlan } from '../logique.ts';
  import { onglets } from '../onglets.ts';

  let { id }: { id: string } = $props();
  const l = $derived(lecture());
  const livre = $derived(l.livres.find((b) => b.id === id));
  const s = $derived(livre?.fiche.synthese ?? null);
  const idees = $derived((s?.idees ?? []).filter(Boolean));
  const plan = $derived(planCinqMinutes(livre?.titre ?? '', s, notesDuLivre(l, id), livre?.fiche.pourquoi ?? ''));
  let debut = $state<number | null>(null);
  const ecoule = $derived(debut === null ? null : Math.min(300, Math.max(0, Math.floor((horloge.maintenant - debut) / 1000))));
  const courante = $derived(ecoule === null ? -1 : plan.findIndex((p) => ecoule < p.a));
  const fini = $derived(ecoule !== null && ecoule >= 300);
  const modifier = $derived(`/lire/synthese/${id}`);

  async function partager() {
    const texte = texteDuPlan(livre?.titre ?? '', plan);
    try {
      if (navigator.share) await navigator.share({ text: texte });
      else { await navigator.clipboard.writeText(texte); dire('Plan copié'); }
    } catch { /* partage abandonné */ }
  }
</script>

<Coque titre="Enseigne-le." surtitre={livre ? `${livre.titre}${livre.statut === 'fini' ? ' · fini' : ''}` : 'Livre introuvable'} retour="/lire/livre/{id}" onglets={onglets('cahier')} ruban={false}
  secondaire={{ label: 'Partager', onclick: () => void partager() }}
  action={{ label: debut === null ? 'Répéter' : fini ? 'Recommencer' : 'Arrêter', onclick: () => (debut = debut === null || fini ? Date.now() : null) }}>
  <span class="l-duo" hidden></span>
  <Roue {plan} {ecoule} />

  <div class="l-pile">
    {#if s}
      {#if s.phrase}<a class="l-carte" href={modifier}><span class="l-corps"><span class="l-sur">En une phrase</span><span class="l-titre">{s.phrase}</span></span></a>{/if}
      {#if idees.length}
        <ol class="idees">{#each idees as i, n (n)}<li><span>{n + 1}</span>{i}</li>{/each}</ol>
      {/if}
      <div class="l-trio trois">
        <div><b>{s.acte || '·'}</b><small>mon acte</small></div>
        <div><b>{s.pour || '·'}</b><small>à qui</small></div>
        <div><b>{s.prochain ? '30 j' : 'non'}</b><small>relire</small></div>
      </div>
      <a class="lien" href={modifier}>Modifier la synthèse</a>
    {:else}
      <a class="l-carte" href={modifier}><span class="l-corps"><span class="l-sur">Une phrase, trois idées, un acte</span><span class="l-titre">Écrire d’abord la synthèse</span></span><span class="l-chevron" aria-hidden="true">›</span></a>
    {/if}
  </div>

  <section class="bloc">
    <p class="rubrique">Le plan, minute par minute</p>
    <ol class="plan filets">
      {#each plan as p, i (i)}
        <li class:ici={i === courante} aria-current={i === courante ? 'step' : undefined}>
          <span class="heure">{minutesSecondes(p.de)}</span>
          <span class="corps"><span class="rubrique">{p.titre}</span><span class="texte">{p.texte}</span></span>
        </li>
      {/each}
    </ol>
  </section>
</Coque>

<style>
  .idees { list-style: none; margin: 0; padding: 4px 18px; background: var(--carte-papier); border: 1px solid var(--trait); border-radius: 14px; }
  .idees li { display: flex; gap: 12px; align-items: baseline; padding: 11px 0; font-size: 15px; overflow-wrap: anywhere; }
  .idees li + li { border-top: 1px solid var(--trait); }
  .idees li span { font-family: var(--serif); font-size: 20px; color: var(--gris); }
  .trois b { font-size: 20px; display: -webkit-box; -webkit-line-clamp: 3; line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; overflow-wrap: anywhere; }
  .plan { list-style: none; padding: 0; margin: 0; }
  .plan li { display: flex; gap: 14px; padding: 14px 0; }
  .heure { flex: none; width: 36px; font-size: 13px; color: var(--gris); font-variant-numeric: tabular-nums; }
  .corps { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
  .texte { font-family: var(--serif); font-size: 18px; line-height: 1.45; overflow-wrap: anywhere; }
  .ici .heure, .ici .rubrique { color: var(--rouge); font-weight: 700; }
</style>
