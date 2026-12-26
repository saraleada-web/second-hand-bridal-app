// Vergleichen von Fotos: Jedes Foto hat 512 "Merkmale" (kleine Zahlen). Je ähnlicher zwei Fotos aussehen,
// desto ähnlicher sind ihre Merkmale. Die Wörter in texte.json sind mit demselben Modell berechnet
// (werkzeuge/fotosuche_modell.py), darum kann man Fotos auch mit Wörtern vergleichen.
import type { Artikel, Kategorie } from '../daten';
import TEXTE from './texte.json';

/** Bei einem neuen Modell erhöhen, dann werden alle Fotos neu beschrieben */
export const MODELL_VERSION = 1;
/** So viele Fotos je Anzeige werden verglichen (die ersten, also Titelbild zuerst) */
export const FOTOS_JE_ANZEIGE = 3;

export type FotoMerkmale = { v: number; m: string[] };

/** Base64 (512 Bytes, um 128 verschoben) → Zahlen, Länge 1 */
function lesen(text: string): Float32Array {
  const roh = atob(text);
  const a = new Float32Array(roh.length);
  let laenge = 0;
  for (let i = 0; i < roh.length; i++) {
    a[i] = roh.charCodeAt(i) - 128;
    laenge += a[i] * a[i];
  }
  laenge = Math.sqrt(laenge) || 1;
  for (let i = 0; i < a.length; i++) a[i] /= laenge;
  return a;
}

function vergleich(a: Float32Array, b: Float32Array): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += a[i] * b[i];
  return s;
}

/** Hat die Anzeige schon Merkmale vom aktuellen Modell? */
export function hatMerkmale(a: Artikel): boolean {
  return a.fotoMerkmale?.v === MODELL_VERSION && a.fotoMerkmale.m.length > 0;
}

/** Was ist auf dem Foto zu sehen? Im Zweifel ein Brautkleid, denn auf Kleiderfotos sieht man oft auch Schleier und Schmuck. */
export function kategorieErkennen(merkmale: string): Kategorie {
  const foto = lesen(merkmale);
  return TEXTE.kategorien
    .map((k) => ({
      name: k.name as Kategorie,
      wert: Math.max(...k.m.map((m) => vergleich(foto, lesen(m)))) + (k.name === 'Brautkleid' ? 0.02 : 0),
    }))
    .sort((x, y) => y.wert - x.wert)[0].name;
}

function aufLaengeEins(a: Float32Array): Float32Array {
  const laenge = Math.sqrt(vergleich(a, a)) || 1;
  return a.map((x) => x / laenge);
}

/**
 * Zwei Blicke auf ein Foto: "bild" = Gesamteindruck ohne das, was alle Fotos der Kategorie gemeinsam haben;
 * "stil" = wie gut Wörter wie "tulle", "mermaid" oder "lace" passen. So zählt der Schnitt mehr als der Hintergrund.
 */
function blickwinkel(kategorie: Kategorie): (merkmale: string) => { bild: Float32Array; stil: Float32Array } {
  const g = TEXTE.gruppen[kategorie];
  const mitte = lesen(g.mitte);
  const woerter = g.woerter.map((w) => ({ ...w, m: lesen(w.m) }));
  return (merkmale) => {
    const f = lesen(merkmale);
    return {
      bild: aufLaengeEins(f.map((x, i) => x - mitte[i])),
      stil: aufLaengeEins(Float32Array.from(woerter, (w) => (vergleich(f, w.m) - w.schnitt) / w.streuung)),
    };
  };
}

export type Treffer = { artikel: Artikel; wert: number };

/** Artikel einer Kategorie nach Ähnlichkeit sortieren. Von jeder Anzeige zählt das Foto, das am besten passt. */
export function aehnlichste(merkmale: string, kategorie: Kategorie, artikel: Artikel[]): Treffer[] {
  const blick = blickwinkel(kategorie);
  const gesucht = blick(merkmale);
  const wert = (m: string) => {
    const b = blick(m);
    return (vergleich(gesucht.bild, b.bild) + vergleich(gesucht.stil, b.stil)) / 2;
  };
  return artikel
    .filter((a) => a.kategorie === kategorie && hatMerkmale(a))
    .map((a) => ({ artikel: a, wert: Math.max(...a.fotoMerkmale!.m.map(wert)) }))
    .sort((x, y) => y.wert - x.wert);
}
