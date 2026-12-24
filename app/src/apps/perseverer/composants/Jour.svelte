<script lang="ts">
  import { jourCourt } from '../dates.ts';
  let { jour, ici = false }: { jour: string; ici?: boolean } = $props();
</script>

<span class="jour" class:ici><b>{jourCourt(jour)}</b><span>{Number(jour.slice(8))}</span></span>
