// Beschreibt im Hintergrund die Fotos meiner eigenen Anzeigen, damit andere sie über die Fotosuche finden.
// Das passiert einmal je Anzeige: kurz nach dem Einstellen (oder nach neuen Fotos), bei älteren Anzeigen beim nächsten Öffnen der App.
import { useEffect, useRef } from 'react';
import { useAppZustand } from '../appZustand';
import { fotoMerkmaleSpeichern } from '../anzeigen';
import { useKonto } from '../konto';
import { anzeigeBeschreiben, hatMerkmale, suchFotos } from './merkmale';

export function EigeneFotosBeschreiben() {
  const { alleArtikel } = useAppZustand();
  const { session } = useKonto();
  const meineId = session?.user.id;
  const versucht = useRef(new Set<string>());

  useEffect(() => {
    if (!meineId) return;
    for (const a of alleArtikel) {
      if (!a.echt || a.verkaeuferinId !== meineId || !a.fotos?.length || hatMerkmale(a)) continue;
      const schluessel = `${a.id} ${suchFotos(a).join()}`;
      if (versucht.current.has(schluessel)) continue;
      versucht.current.add(schluessel);
      anzeigeBeschreiben(a).then((m) => m && fotoMerkmaleSpeichern(a.id, m));
    }
  }, [alleArtikel, meineId]);

  return null;
}
