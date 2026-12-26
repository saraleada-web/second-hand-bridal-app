// Beschreibt im Hintergrund die Fotos meiner eigenen Anzeigen, damit andere sie über die Fotosuche finden.
// Das passiert einmal je Anzeige: kurz nach dem Einstellen, bei älteren Anzeigen beim nächsten Öffnen der App.
import { useEffect, useRef } from 'react';
import { useAppZustand } from '../appZustand';
import { fotoMerkmaleSpeichern } from '../anzeigen';
import { useKonto } from '../konto';
import { fotoMerkmale } from './auftraege';
import { FOTOS_JE_ANZEIGE, hatMerkmale, MODELL_VERSION } from './merkmale';

export function EigeneFotosBeschreiben() {
  const { alleArtikel } = useAppZustand();
  const { session } = useKonto();
  const meineId = session?.user.id;
  const versucht = useRef(new Set<string>());

  useEffect(() => {
    if (!meineId) return;
    for (const a of alleArtikel) {
      if (!a.echt || a.verkaeuferinId !== meineId || !a.fotos?.length || hatMerkmale(a) || versucht.current.has(a.id)) continue;
      versucht.current.add(a.id);
      (async () => {
        const m: string[] = [];
        for (const url of a.fotos!.slice(0, FOTOS_JE_ANZEIGE)) {
          const eines = await fotoMerkmale(url).catch(() => null);
          if (eines) m.push(eines);
        }
        if (m.length) await fotoMerkmaleSpeichern(a.id, { v: MODELL_VERSION, m });
      })();
    }
  }, [alleArtikel, meineId]);

  return null;
}
