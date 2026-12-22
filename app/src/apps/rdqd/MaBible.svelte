<script lang="ts">
  // Ma Bible : les 66 livres sur quatre étagères, remplis selon les chapitres médités (spec §21).
  import { LIVRES } from '@core/bible.ts';
  import { routeur } from '../../routeur.svelte.ts';
  import { aujourdhui } from '../../data/temps.svelte.ts';
  import Coque from '../commun/Coque.svelte';
  import { onglets } from './onglets.ts';
  import { projets, rencontres } from './etat.svelte.ts';
  import { proposer, zones } from './suite.ts';
  import { ETAGERES, annees, remplissage } from './vue.ts';

  const auj = $derived(aujourdhui());
  const tout = $derived(rencontres());
  const total = $derived(zones(tout).size);
  const ici = $derived(proposer(tout, projets()).lieu);
  const rempli = $derived(remplissage(tout, auj));
  const cumul = $derived(annees(tout, auj));
  const pourcent = $derived(total && total < 12 ? '< 1 %' : `${Math.round((total / 1189) * 100)} %`);

  const poids = (l: number) => 10 + 1.5 * Math.sqrt(LIVRES[l].chapitres);
  // La dernière étagère (plus courte) garde l'échelle de la troisième.
  const reste = ETAGERES[2].reduce((s, l) => s + poids(l), 0) - ETAGERES[3].reduce((s, l) => s + poids(l), 0);
  const part = (n: number, l: number) => (n ? Math.max(9, (n / LIVRES[l].chapitres) * 100) : 0);
  const nombre = (n: number) => n.toLocaleString('fr-CA');
</script>

<Coque titre="Ma Bible" surtitre={`${nombre(total)} chapitre${total > 1 ? 's' : ''} sur ${nombre(1189)}`} onglets={onglets('bible')}
  action={{ label: `Ouvrir ${LIVRES[ici.l].nom}`, onclick: () => routeur.aller(`/rdqd/livre/${ici.l}?c=${ici.c}`) }}>
  <div class="bibliotheque">
    {#each ETAGERES as rang, k (k)}
      <div class="etage">
        <div class="dos-rang">
          {#each rang as l (l)}
            {@const x = rempli.get(l) ?? { avant: 0, cette: 0 }}
            {@const n = x.avant + x.cette}
            <a class="dos" style:flex-grow={poids(l)} style:height={`${87 + ((l * 7 + LIVRES[l].nom.length * 5) % 4) * 4}px`} href={`/rdqd/livre/${l}`}
              aria-label={`${LIVRES[l].nom}, ${n} chapitre${n > 1 ? 's' : ''} sur ${LIVRES[l].chapitres} médité${n > 1 ? 's' : ''}${ici.l === l ? ', tu es ici' : ''}`}>
              {#if ici.l === l}<i class="signet-ici"></i>{/if}
              <span class="corps">
                <b class="abr">{LIVRES[l].abrev}</b>
                <span class="couche avant" style:height={`${part(x.avant, l)}%`}></span>
                <span class="couche cette" style:bottom={`${part(x.avant, l)}%`} style:height={`${part(x.cette, l)}%`}></span>
                <b class="abr dessus" style:clip-path={`inset(0 0 ${100 - part(n, l)}% 0)`}>{LIVRES[l].abrev}</b>
              </span>
            </a>
          {/each}
          {#if k === 3}<span class="pourcent" style:flex-grow={reste}>{pourcent}</span>{/if}
        </div>
        <div class="r-rayon"></div><div class="r-ombre"></div>
      </div>
    {/each}
  </div>
  <p class="legende">
    {#if cumul.length > 1}<span><i class="avant"></i>Avant {auj.slice(0, 4)}</span>{/if}
    <span><i class="cette"></i>{auj.slice(0, 4)}</span>
    <span><i class="ici"></i>Tu es ici</span>
  </p>
  <div class="annees">
    {#each cumul as a (a.annee)}
      <div class="r-carte annee" class:courante={a.annee === auj.slice(0, 4)} role="img" aria-label={`Fin ${a.annee} : ${a.chapitres.size} chapitres`}>
        {#each ETAGERES as rang, k (k)}
          <div class="mini" style:width={`${(rang.length / 22) * 100}%`}>
            {#each rang as l (l)}
              {@const n = Array.from({ length: LIVRES[l].chapitres }, (_, i) => i + 1).filter((c) => a.chapitres.has(`${l}.${c}`)).length}
              <i><i style:height={n ? `${Math.max(36, (n / LIVRES[l].chapitres) * 100)}%` : '0'}></i></i>
            {/each}
          </div>
        {/each}
        <p><small>{a.annee}</small><span>{a.chapitres.size}</span></p>
      </div>
    {/each}
  </div>
</Coque>

<style>
  .etage + .etage { margin-top: 14px; }
  .dos-rang { display: flex; align-items: flex-end; gap: 1.5px; height: 100px; }
  .dos { position: relative; flex: 1 1 0; min-width: 0; text-decoration: none; }
  .corps { position: absolute; inset: 0; overflow: hidden; border-radius: 3px 3px 1px 1px; background: var(--cadre); box-shadow: inset 0 0 0 1px var(--trait); }
  .corps::after { content: ''; position: absolute; left: 0; right: 0; top: 7px; height: 1px; background: var(--moyen); }
  .couche { position: absolute; left: 0; right: 0; bottom: 0; }
  .couche.avant { background: var(--moyen); }
  .couche.cette { background: var(--encre); }
  .abr { position: absolute; inset: 0; display: flex; align-items: center; justify-content: center; writing-mode: vertical-rl; transform: rotate(180deg); font-size: 10px; font-weight: 700; white-space: nowrap; color: var(--gris); }
  /* La partie de l'étiquette posée sur le remplissage (tournée d'un demi-tour : le rognage part du haut). */
  .abr.dessus { z-index: 1; color: var(--papier); }
  .signet-ici { position: absolute; left: calc(50% - 5px); top: -15px; width: 10px; height: 22px; background: var(--rouge); clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 72%, 0 100%); z-index: 2; }
  .pourcent { flex: 0 1 0; align-self: center; text-align: right; font-family: var(--serif); font-size: clamp(30px, 11vw, 54px); line-height: 1; white-space: nowrap; }
  .legende { display: flex; justify-content: center; gap: 20px; margin: 12px 0 14px; font-size: 12px; color: var(--gris); }
  .legende span { display: inline-flex; align-items: center; gap: 6px; }
  .legende i { width: 10px; height: 10px; border-radius: 2px; }
  .legende .avant { background: var(--moyen); }
  .legende .cette { background: var(--encre); }
  .legende .ici { background: var(--rouge); }
  .annees { display: flex; gap: 8px; }
  .annee { flex: 1; min-width: 0; max-width: 50%; padding: 10px 10px 8px; }
  .annee.courante { border-color: var(--encre); }
  .mini { display: flex; gap: 1px; margin-bottom: 2px; }
  .mini > i { position: relative; flex: 1; height: 14px; background: var(--trait); }
  .mini i i { position: absolute; left: 0; right: 0; bottom: 0; background: var(--encre); }
  .annee p { display: flex; justify-content: space-between; align-items: baseline; margin-top: 6px; }
  .annee small { font-size: 12px; color: var(--gris); }
  .annee span { font-family: var(--serif); font-size: 19px; }
</style>
