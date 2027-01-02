<script lang="ts">
  import Coque from '../../commun/Coque.svelte';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { routeur } from '../../../routeur.svelte.ts';
  import { ajouterProjet } from '../depot.ts';
  import { creneaux, enFinDePhrase, jourDit } from '../logique.ts';
  import { nomPeriode, objectifDit, type PeriodeObjectif, type UniteObjectif } from '../memoire.ts';

  let titre = $state(''), but = $state(''), nombre = $state('6'), debut = $state<string>(aujourdhui());
  let cible = $state('1'), unite = $state<UniteObjectif>('livres'), periode = $state<PeriodeObjectif>('semaine'), tous = $state('1');
  const MAX = 520, CIBLE_MAX = 10_000;
  const borne = (v: string | number, max: number) => Math.max(1, Math.min(max, parseInt(String(v), 10) || 0));
  const n = $derived(borne(nombre, MAX));
  const objectif = $derived({ nombre: borne(cible, CIBLE_MAX), unite, periode, tous: borne(tous, 99) });
  const projet = $derived({
    titre: titre.trim(), but: but.trim(), debut: debut || aujourdhui(), livres: Array<null>(n).fill(null), objectif,
    // Pour une version de l'application qui ne lit pas encore `objectif`.
    semaines: periode === 'semaine' ? objectif.tous : 1
  });
  const fin = $derived(unite === 'livres' ? creneaux(projet, () => false, aujourdhui()).at(-1)!.fin : null);
  const pas = (d: number) => (nombre = String(borne(Math.max(1, n + d), MAX)));
  const pasCible = (sens: number) => (cible = String(borne(Math.max(1, objectif.nombre + sens * (unite === 'livres' ? 1 : 5)), CIBLE_MAX)));
  /** Changer d'unité propose un nombre qui a un sens dans celle-ci. */
  function choisirUnite(u: UniteObjectif) {
    if (u === unite) return;
    unite = u;
    cible = { livres: '1', pages: '20', minutes: '30' }[u];
  }
  function creer() {
    if (!titre.trim()) return;
    const id = ajouterProjet(projet);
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
    <p class="etiquette-champ">Mon objectif</p>
    <div class="pas">
      <button type="button" aria-label="Diminuer l’objectif" onclick={() => pasCible(-1)}>−</button>
      <input inputmode="numeric" bind:value={cible} onblur={() => (cible = String(objectif.nombre))} onfocus={(e) => e.currentTarget.select()} aria-label="Mon objectif" />
      <button type="button" aria-label="Augmenter l’objectif" onclick={() => pasCible(1)}>+</button>
    </div>
    <div class="l-pilules" role="group" aria-label="De quoi">
      {#each [['livres', 'Livres'], ['pages', 'Pages'], ['minutes', 'Minutes']] as [v, nom] (v)}
        <button type="button" class="l-pilule" aria-pressed={unite === v} onclick={() => choisirUnite(v as UniteObjectif)}>{nom}</button>
      {/each}
    </div>
    <div class="l-pilules" role="group" aria-label="Quand">
      {#each [['jour', 'Par jour'], ['semaine', 'Par semaine'], ['mois', 'Par mois'], ['an', 'Par an']] as [v, nom] (v)}
        <button type="button" class="l-pilule" aria-pressed={periode === v} onclick={() => (periode = v as PeriodeObjectif)}>{nom}</button>
      {/each}
    </div>
    <label>Sur combien de {nomPeriode(periode, 2)}
      <input class="champ" inputmode="numeric" bind:value={tous} onblur={() => (tous = String(objectif.tous))} onfocus={(e) => e.currentTarget.select()} />
    </label>
    <p class="etiquette-champ">Combien de livres dans le projet</p>
    <div class="pas">
      <button type="button" aria-label="Un livre de moins" onclick={() => pas(-1)}>−</button>
      <input inputmode="numeric" bind:value={nombre} onblur={() => (nombre = String(n))} onfocus={(e) => e.currentTarget.select()} aria-label="Combien de livres" />
      <button type="button" aria-label="Un livre de plus" onclick={() => pas(1)}>+</button>
    </div>
    <label>Début <input class="champ" type="date" bind:value={debut} /></label>
    <p class="discret">{objectifDit(projet)} · {n} {n > 1 ? 'livres' : 'livre'}{fin ? ` · jusqu’au ${enFinDePhrase(jourDit(fin, aujourdhui()))}` : ''}</p>
  </div>
</Coque>
