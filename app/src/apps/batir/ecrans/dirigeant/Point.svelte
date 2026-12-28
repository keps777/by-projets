<script lang="ts">
  // Mon point de la semaine : les valeurs que la suite a déjà, relues puis partagées par moi.
  import { jourSemaine } from '@core/dates.ts';
  import { aujourdhui } from '../../../../data/temps.svelte.ts';
  import Message, { type Brouillon } from '../../composants/Message.svelte';
  import { consignes, sources } from '../../depot.ts';
  import { messagePoint, periode, pointDeSemaine, pointPret, semaineDe, tuiles } from '../../dirigeant.ts';

  const auj = $derived(aujourdhui());
  // Le lundi, c'est la semaine écoulée qu'on rend.
  let passee = $state(jourSemaine(aujourdhui()) === 0), brouillon = $state<Brouillon | null>(null);
  const point = $derived(pointDeSemaine(sources(), semaineDe(auj, passee)));
  const relire = () => { brouillon = { titre: 'Mon point de la semaine', texte: messagePoint(point, consignes.tous()) }; };
</script>

<section class="epaisse" aria-label="Mon point de la semaine">
  <p class="rubrique">{passee ? 'Mon point de la semaine passée' : 'Mon point de la semaine'}{pointPret(point) ? ' · prêt' : ''}</p>
  <div class="bt-chiffres">
    {#each tuiles(point) as t (t.nom)}<div><b>{t.valeur}</b><small>{t.nom}</small></div>{/each}
  </div>
  <button type="button" class="bt-plein" onclick={relire}>Relire et envoyer sur WhatsApp</button>
  <p class="bt-bas discret">D’après ce que tu as noté {periode(point, auj)}.
    <button type="button" class="lien" onclick={() => (passee = !passee)}>{passee ? 'Cette semaine' : 'La semaine passée'}</button></p>
</section>

<Message {brouillon} onfermer={() => (brouillon = null)} />

<style>
  .bt-chiffres { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 8px; margin: 8px 0 12px; }
  .bt-chiffres div { padding: 9px 10px; border-radius: 13px; background: var(--r-creux); }
  b { display: block; font: 500 23px var(--serif); white-space: nowrap; }
  small { font-size: 12px; color: var(--gris); }
  .bt-plein { width: 100%; min-height: 46px; border: 0; border-radius: 14px; background: var(--encre); color: var(--papier); font: 600 15px var(--sans); cursor: pointer; }
  .bt-bas { margin: 8px 0 -8px; font-size: 12px; }
  .bt-bas .lien { font-size: 12px; }
</style>
