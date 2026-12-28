// Garde l'écran allumé tant qu'on prie, si l'appareil l'accepte. Rend la fonction qui relâche.
type Verrou = { release(): Promise<void> };

export function veiller(): () => void {
  let verrou: Verrou | null = null, fini = false;
  const demander = async () => {
    try {
      const v = await (navigator as Navigator & { wakeLock?: { request(t: 'screen'): Promise<Verrou> } }).wakeLock?.request('screen');
      if (fini) void v?.release(); else verrou = v ?? null;
    } catch { /* refusé : l'écran s'éteindra, le chrono continue */ }
  };
  const retour = () => { if (document.visibilityState === 'visible') void demander(); };
  void demander();
  document.addEventListener('visibilitychange', retour);
  return () => { fini = true; document.removeEventListener('visibilitychange', retour); void verrou?.release().catch(() => {}); };
}
