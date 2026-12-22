<script lang="ts">
  // Ma règle de lecteur : ce que je décide une fois, l'application le garde.
  import Coque from '../../commun/Coque.svelte';
  import { routeur } from '../../../routeur.svelte.ts';
  import { dire } from '../../../ui/toast.svelte.ts';
  import { ecrireRegle, lecture } from '../depot.ts';

  const r = lecture().regle;
  let minutes = $state(r.minutes ? String(r.minutes) : '');
  let livres = $state(r.livresParAn ? String(r.livresParAn) : '');
  let moment = $state(r.moment);
  let principes = $state(r.principes.join('\n'));
  const entier = (t: string, max: number) => Math.max(0, Math.min(max, parseInt(t, 10) || 0));
  function garder() {
    ecrireRegle({ minutes: entier(minutes, 1440), livresParAn: entier(livres, 1000), moment: moment.trim(), principes: principes.split('\n').map((x) => x.trim()).filter(Boolean) });
    dire('C’est ta règle');
    routeur.retour('/lire/moi');
  }
</script>

<Coque titre="Décide." surtitre="Ma règle de lecteur" retour="/lire/moi" action={{ label: 'C’est ma règle', onclick: garder }}>
  <div class="champs">
    <div class="deux">
      <label>Minutes par jour <input class="champ" inputmode="numeric" bind:value={minutes} placeholder="0" /></label>
      <label>Livres par an <input class="champ" inputmode="numeric" bind:value={livres} placeholder="0" /></label>
    </div>
    <label>Quand et où je lis <input class="champ" bind:value={moment} placeholder="Ex. le soir, à mon bureau" /></label>
    <label>Mes principes, un par ligne
      <textarea class="champ" rows="5" bind:value={principes} placeholder="Je ne ferme pas un livre sans un pas à vivre."></textarea>
    </label>
  </div>
</Coque>
