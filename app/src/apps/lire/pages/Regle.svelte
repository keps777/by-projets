<script lang="ts">
  // Ma règle de lecteur : ce que je décide une fois, l'application le garde. Avec ?cap=, on ne choisit que l'objectif de cette année-là.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { aujourdhui } from '../../../data/temps.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { ecrireRegle, lecture, objectifDe } from '../depot.ts';

  const r = lecture().regle;
  const an = aujourdhui().slice(0, 4);
  const demande = routeur.params.get('cap');
  const cap = demande && /^\d{4}$/.test(demande) && demande !== an ? demande : null;
  let minutes = $state(r.minutes ? String(r.minutes) : '');
  const actuel = objectifDe(r, cap ?? an);
  let livres = $state(actuel ? String(actuel) : '');
  let moment = $state(r.moment);
  let principes = $state(r.principes.join('\n'));
  const entier = (t: string, max: number) => Math.max(0, Math.min(max, parseInt(t, 10) || 0));
  function garder() {
    const n = entier(livres, 1000);
    // L'année en cours garde son objectif quand on fixe celui d'une autre.
    const caps = cap ? { ...r.caps, [cap]: n } : r.caps?.[an] !== undefined ? { ...r.caps, [an]: n } : r.caps;
    ecrireRegle({
      minutes: entier(minutes, 1440), livresParAn: cap ? r.livresParAn : n, moment: moment.trim(),
      principes: principes.split('\n').map((x) => x.trim()).filter(Boolean), ...(caps ? { caps } : {})
    });
    dire(cap ? `Ton cap ${cap} est pris` : 'C’est ta règle');
    routeur.retour('/lire/parcours');
  }
</script>

<Coque titre={cap ? `Mon cap ${cap}.` : 'Décide.'} surtitre="Ma règle de lecteur" retour="/lire/parcours" action={{ label: cap ? 'C’est mon cap' : 'C’est ma règle', onclick: garder }} ruban={false}>
  <div class="champs">
    <div class="deux">
      <label>Minutes par jour <input class="champ" inputmode="numeric" bind:value={minutes} placeholder="0" /></label>
      <label>{cap ? `Livres en ${cap}` : 'Livres par an'} <input class="champ" inputmode="numeric" bind:value={livres} placeholder="0" /></label>
    </div>
    <label>Quand et où je lis <input class="champ" bind:value={moment} placeholder="Ex. le soir, à mon bureau" /></label>
    <label>Mes principes, un par ligne
      <textarea class="champ" rows="5" bind:value={principes} placeholder="Je ne ferme pas un livre sans un pas à vivre."></textarea>
    </label>
  </div>
</Coque>
