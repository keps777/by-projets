<script lang="ts">
  // « Jusqu'ici » : ce que Dieu a fait, le temps passé avec lui, les psaumes des jours d'avant.
  import Coque from '../../commun/Coque.svelte';
  import Verset from '../composants/Verset.svelte';
  import { mesTemps, psaumes, sujets } from '../magasin.svelte.ts';
  import { apres, duree, exauces, ouverts } from '../logique.ts';
  import { ISOLES } from '../contenu/refs.ts';
  import { jourEnLettres, ui } from '../etat.svelte.ts';
  import { onglets } from '../onglets.ts';

  const t = $derived(mesTemps());
  const max = $derived(Math.max(1, ...t.sept.map((x) => x.secondes)));
  const oui = $derived(exauces(sujets()));
  const attente = $derived(ouverts(sujets()).length);
  const mes = $derived(psaumes());
  const jourCourt = new Intl.DateTimeFormat('fr-CA', { weekday: 'short', timeZone: 'UTC' });
</script>

<Coque titre="Jusqu’ici." onglets={onglets('jusquici')}>
  <Verset ref={ISOLES.memoire} />

  <p class="rubrique section">Mon temps avec lui</p>
  <div class="chiffres">
    <span><b>{duree(t.jour)}</b><span>aujourd’hui</span></span>
    <span><b>{duree(t.semaine)}</b><span>semaine</span></span>
    <span><b>{duree(t.mois)}</b><span>mois</span></span>
    <span><b>{duree(t.annee)}</b><span>année</span></span>
  </div>
  <ol class="sept" aria-label="Les sept derniers jours">
    {#each t.sept as x (x.jour)}
      <li>
        <span class="j">{jourCourt.format(new Date(`${x.jour}T12:00:00Z`))}</span>
        <span class="piste"><span style:width={`${(x.secondes / max) * 100}%`}></span></span>
        <span class="v">{x.secondes ? duree(x.secondes) : '—'}</span>
      </li>
    {/each}
  </ol>
  <button type="button" class="lien" onclick={() => (ui.saisie = true)}>Noter un temps déjà fait</button>

  <p class="rubrique section">Il a répondu ({oui.length})</p>
  {#if oui.length}
    <ul class="liste filets">
      {#each oui as s (s.id)}
        <li><a href={`/priere/exauce/${s.id}`}>
          <span class="t">{s.texte}</span>
          {#if s.reponse}<span class="reponse">{s.reponse}</span>{/if}
          <span class="d">{jourEnLettres(s.exauce!)}, {apres(s.cree, s.exauce!)}</span>
        </a></li>
      {/each}
    </ul>
  {:else}
    <p class="discret">Quand un sujet sera exaucé, il restera ici, daté.</p>
  {/if}
  <a class="lien bas" href="/priere/sujets">{attente} en attente</a>

  {#if mes.length}
    <p class="rubrique section">Mes psaumes</p>
    <ul class="liste filets">
      {#each mes.slice(0, 30) as p (p.jour)}
        <li><a href={`/priere/psaume/${p.jour}`}><span class="t">{jourEnLettres(p.jour)}</span><span class="d">{p.nombre} merci{p.nombre > 1 ? 's' : ''}</span></a></li>
      {/each}
    </ul>
  {/if}
</Coque>

<style>
  .section { margin: 28px 0 10px; }
  .chiffres { display: grid; grid-template-columns: 1fr 1fr; border-top: 1px solid var(--encre); }
  .chiffres > span { display: flex; flex-direction: column; padding: 10px 0; border-bottom: 1px solid var(--trait); }
  b { font-family: var(--serif); font-weight: 500; font-size: 28px; font-variant-numeric: tabular-nums; }
  .chiffres span span { font-size: 13px; color: var(--gris); }
  .sept { list-style: none; margin: 16px 0 8px; padding: 0; }
  .sept li { display: flex; align-items: center; gap: 10px; min-height: 30px; font-size: 13px; }
  .j { width: 36px; color: var(--gris); }
  .piste { flex: 1; height: 1px; background: var(--trait); position: relative; }
  .piste span { position: absolute; left: 0; top: -2px; height: 5px; background: var(--encre); }
  .sept li:last-child .piste span { background: var(--rouge); }
  .v { width: 62px; text-align: right; font-variant-numeric: tabular-nums; }
  li a { display: flex; flex-direction: column; justify-content: center; gap: 2px; min-height: 56px; padding: 10px 0; color: var(--encre); text-decoration: none; overflow-wrap: anywhere; }
  .t { font-family: var(--serif); font-size: 19px; line-height: 1.3; }
  .reponse { font-size: 14px; line-height: 1.45; }
  .d { font-size: 13px; color: var(--gris); }
  .bas { display: inline-flex; align-items: center; }
</style>
