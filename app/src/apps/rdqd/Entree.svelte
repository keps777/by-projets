<script lang="ts">
  // Une rencontre en une ligne : la date en tuile, le passage, et le temps.
  import type { Jour } from '@core/types.ts';
  import { moisCourt } from './dates.ts';

  let { href, jour, titre, sous, droite = '' }: { href: string; jour: Jour; titre: string; sous: string; droite?: string } = $props();
</script>

<a class="page r-carte entree" {href}>
  <span class="date"><b>{Number(jour.slice(8, 10))}</b><small>{moisCourt(jour)}</small></span>
  <span class="corps"><strong>{titre}</strong><span class="extrait">{sous}</span></span>
  <span class="droite">{droite}</span>
</a>

<style>
  .entree { display: flex; align-items: center; gap: 14px; padding: 10px 16px; text-decoration: none; }
  .date { flex: none; width: 46px; height: 50px; border-radius: 10px; background: var(--cadre); border-top: 5px solid var(--moyen); box-sizing: border-box; display: flex; flex-direction: column; align-items: center; justify-content: center; }
  .date b { font-family: var(--serif); font-weight: 500; font-size: 20px; line-height: 1; }
  .date small { font-size: 10px; color: var(--gris); }
  .corps { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 2px; }
  strong { font-size: 16px; font-weight: 600; overflow-wrap: anywhere; }
  .extrait { font-size: 13px; color: var(--gris); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .droite { flex: none; font-size: 13px; font-weight: 600; }
</style>
