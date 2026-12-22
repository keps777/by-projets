<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ajouterProjet } from '../depot.ts';
  import { creneaux, enFinDePhrase, jourDit } from '../logique.ts';

  let titre = $state(''), but = $state(''), nombre = $state('6'), semaines = $state(2), debut = $state<string>(aujourdhui());
  const n = $derived(Math.max(1, Math.min(104, parseInt(nombre, 10) || 0)));
  const fin = $derived(creneaux({ titre, but, semaines, debut: debut || aujourdhui(), livres: Array(n).fill(null) }, () => false, aujourdhui()).at(-1)!.fin);
  const pas = (d: number) => (nombre = String(Math.max(1, Math.min(104, n + d))));
  function creer() {
    if (!titre.trim()) return;
    const id = ajouterProjet({ titre: titre.trim(), but: but.trim(), semaines, debut: debut || aujourdhui(), livres: Array(n).fill(null) });
    routeur.aller(`/lire/projet/${id}`, true);
  }
</script>

<Coque titre="Prévois." surtitre="Nouveau projet" retour="/lire/projets" ruban={false} action={{ label: 'Créer le projet', onclick: creer, desactive: !titre.trim() }}>
  <div class="champs">
    <label>Nom du projet
      <input class="champ" bind:value={titre} placeholder="Le sujet que je veux maîtriser" />
    </label>
    <label>Pourquoi
      <textarea class="champ" rows="2" bind:value={but} placeholder="Facultatif"></textarea>
    </label>
    <p class="etiquette-champ">Combien de livres</p>
    <div class="pas">
      <button type="button" aria-label="Un livre de moins" onclick={() => pas(-1)}>−</button>
      <input inputmode="numeric" bind:value={nombre} onblur={() => (nombre = String(n))} onfocus={(e) => e.currentTarget.select()} aria-label="Combien de livres" />
      <button type="button" aria-label="Un livre de plus" onclick={() => pas(1)}>+</button>
    </div>
    <p class="etiquette-champ">Rythme</p>
    <div class="l-pilules" role="group" aria-label="Rythme">
      {#each [[1, 'Un par semaine'], [2, 'Un en 2 semaines'], [4, 'Un en 4 semaines']] as [v, nom] (v)}
        <button type="button" class="l-pilule" aria-pressed={semaines === v} onclick={() => (semaines = v as number)}>{nom}</button>
      {/each}
    </div>
    <label>Début <input class="champ" type="date" bind:value={debut} /></label>
    <p class="discret">{n} {n > 1 ? 'livres' : 'livre'}, {n * semaines} {n * semaines > 1 ? 'semaines' : 'semaine'}, jusqu’au {enFinDePhrase(jourDit(fin, aujourdhui()))}</p>
  </div>
</Coque>
