<script lang="ts">
  // Un don noté : toucher pour le corriger ou le supprimer.
  import { dateLongue } from '../../finances/logique/dates.ts';
  import type { Don } from '../../finances/logique/types.ts';
  import { montantVu, NOMS } from '../logique.ts';
  import { BASE } from '../onglets.ts';

  let { don, voir, engagement = '' }: { don: Don; voir: boolean; engagement?: string } = $props();
  const detail = $derived([dateLongue(don.jour), don.paie ? `paie du ${dateLongue(don.paie)}` : '', engagement].filter(Boolean).join(' · '));
</script>

<a class="rang" href="{BASE}/don/{don.id}">
  <span class="corps"><b>{don.libelle || NOMS[don.type]}</b><span class="discret">{don.libelle ? `${NOMS[don.type]} · ` : ''}{detail}</span></span>
  <span class="somme">{montantVu(don.cents, voir)}</span>
</a>

<style>
  .rang { text-decoration: none; color: var(--encre); }
  .corps { flex: 1; min-width: 0; overflow-wrap: anywhere; }
  .corps b { display: block; font-weight: 600; }
  .somme { white-space: nowrap; font-variant-numeric: tabular-nums; }
</style>
