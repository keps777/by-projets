<script lang="ts">
  // Le point sur la paie précédente : ce qui a été tenu, et une chose à changer.
  import { ajouterJours } from '@core/dates.ts';
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import Verres from '../composants/Verres.svelte';
  import { bilan, depensesEntre } from '../logique/budget.ts';
  import { ecrireEnveloppe, ecrirePaie } from '../depot.ts';
  import { discretion, vue } from '../etat.svelte.ts';
  import { clair, dollars, libelleSur, REFUS_NUMERO } from '../logique/argent.ts';
  import { dateLongue } from '../logique/dates.ts';
  import { lePoint, titreDuPoint } from '../logique/etat.ts';
  import { periodeDe } from '../logique/paie.ts';
  import { proposer } from '../logique/repartition.ts';

  const t = $derived(vue.tout);
  const periode = $derived(t.reglages ? periodeDe(t.reglages.ref, ajouterJours(vue.periode.debut, -1)) : null);
  // La période entamée à l'installation n'a pas été répartie : on n'y relit que les enveloppes.
  const entamee = $derived(!!periode && t.reglages?.depart?.paie === periode.debut && !t.paies.get(periode.debut)?.validee);
  const paie = $derived.by(() => {
    if (!periode || !vue.plan) return null;
    const p = t.paies.get(periode.debut) ?? proposer(periode.debut, vue.plan);
    return entamee ? { ...p, dime: 0, offrande: 0, objectifs: {} } : p;
  });
  // Une période sans rien de noté (avant d'utiliser l'application) n'a pas de point.
  const vecue = $derived(!!periode && (t.paies.has(periode.debut) || depensesEntre(t.depenses, periode.debut, periode.fin).length > 0 || t.dons.some((d) => d.paie === periode.debut)));
  const poches = $derived(periode ? bilan(t.enveloppes, paie ?? undefined, t.depenses, periode, periode.fin, { revenus: t.revenus, virements: t.virements, depart: t.reglages?.depart }).poches : []);
  const lignes = $derived(vecue && paie ? lePoint(paie, poches, t.dons, t.versements) : []);
  // Une proposition par enveloppe dépassée : lui donner ce qui a vraiment été dépensé (au dollar près).
  const propositions = $derived(lignes.filter((l) => l.sorte === 'enveloppe' && l.reel > l.prevu).map((l) => {
    const cents = Math.ceil(l.reel / 100) * 100;
    return { id: l.id, cents, nom: l.nom, texte: `${l.nom} : ${clair(cents)} $ par paie` };
  }));
  let choix = $state<string | null>(null);
  let libre = $state('');
  let erreur = $state('');

  function clore() {
    if (!paie) return;
    const p = propositions.find((x) => x.id === choix);
    const texte = libre.trim();
    if (!libelleSur(texte)) { erreur = REFUS_NUMERO; return; }
    if (p) { const e = t.enveloppes.find((x) => x.id === p.id); if (e) ecrireEnveloppe({ ...e, parPaie: p.cents }); }
    ecrirePaie({ ...paie, changement: [p?.texte, texte].filter(Boolean).join(' · '), close: true });
    dire('Paie close. On repart.');
    routeur.retour('/finances');
  }
</script>

<Coque titre={lignes.length ? titreDuPoint(lignes) : 'Rien à relire.'} surtitre={periode ? `Paie du ${dateLongue(periode.debut)} au ${dateLongue(periode.fin)}` : 'Le point'} retour="/finances"
  action={lignes.length ? { label: paie?.close ? 'Enregistrer' : 'Clore cette paie', onclick: clore } : null}>
  {#if !lignes.length}
    <p class="vide">Le point apparaît après une première paie : ce que tu avais prévu, et ce qui s’est passé.</p>
  {:else}
    <Verres {lignes} />
    {#if paie?.changement}<p class="vide">Ta réponse : {discretion.masque ? 'masquée' : paie.changement}</p>{/if}
    <p><a class="lien" href="/finances/mois">Comparer les mois</a></p>
    <h2 class="titre-bloc">Qu’est-ce que tu changes ?</h2>
    {#each propositions as p (p.id)}
      <button type="button" class="carte" aria-pressed={choix === p.id} onclick={() => (choix = choix === p.id ? null : p.id)}>{choix === p.id ? '●' : '○'} {p.nom} : {dollars(p.cents)} par paie</button>
    {/each}
    <input class="champ" aria-label="Autre changement" placeholder="Écrire autre chose…" maxlength="140" bind:value={libre} />
    {#if erreur}<p class="alerte" role="alert">{erreur}</p>{/if}
  {/if}
</Coque>
