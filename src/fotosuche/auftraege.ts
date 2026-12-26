// Warteschlange für die Bilderkennung: Die App bittet um die Merkmale eines Fotos, der BildRechner arbeitet sie ab.
type Auftrag = { id: number; url: string; fertig: (merkmale: string) => void; fehler: (e: Error) => void };

const MAX_WARTEN_MS = 60_000;
let naechsteId = 1;
const offen = new Map<number, Auftrag>();
let rechner: ((a: { id: number; url: string }) => void) | null = null;

/** Beschreibt ein Foto (data:- oder https-Adresse) als kurze Zeichenkette, siehe merkmale.ts */
export function fotoMerkmale(url: string): Promise<string> {
  return new Promise((fertig, fehler) => {
    const id = naechsteId++;
    const uhr = setTimeout(() => auftragFehler(id, 'zeit'), MAX_WARTEN_MS);
    offen.set(id, {
      id,
      url,
      fertig: (m) => { clearTimeout(uhr); fertig(m); },
      fehler: (e) => { clearTimeout(uhr); fehler(e); },
    });
    rechner?.({ id, url });
  });
}

export function auftragFertig(id: number, merkmale: string) {
  offen.get(id)?.fertig(merkmale);
  offen.delete(id);
}

export function auftragFehler(id: number, grund: string) {
  offen.get(id)?.fehler(new Error(grund));
  offen.delete(id);
}

export function alleAbbrechen(grund: string) {
  for (const id of [...offen.keys()]) auftragFehler(id, grund);
}

/** Der BildRechner meldet sich an; schon wartende Aufträge bekommt er sofort */
export function rechnerAnmelden(f: (a: { id: number; url: string }) => void): () => void {
  rechner = f;
  offen.forEach((a) => f(a));
  return () => { if (rechner === f) rechner = null; };
}
