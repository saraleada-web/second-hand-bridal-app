// Standort der Nutzerin holen. Der genaue Standort bleibt auf dem Handy:
// er wird nur benutzt, um die Entfernung zu den Artikeln zu rechnen, und nicht gespeichert oder verschickt.
import * as Location from 'expo-location';
import type { Standort } from './appZustand';
import { entfernungKm, Ort, ORTE } from './orte';

/**
 * fragen = true: das Handy fragt um Erlaubnis (nur nach Erklärung aufrufen!).
 * fragen = false: nur holen, wenn die Erlaubnis schon da ist (still, z. B. beim App-Start).
 */
export async function standortHolen(fragen: boolean): Promise<Standort> {
  try {
    const erlaubnis = fragen ? await Location.requestForegroundPermissionsAsync() : await Location.getForegroundPermissionsAsync();
    if (!erlaubnis.granted) return { status: fragen ? 'abgelehnt' : 'unbekannt' };
    const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
    const { latitude: breite, longitude: laenge } = pos.coords;
    let ort: string | undefined;
    try {
      const [adresse] = await Location.reverseGeocodeAsync({ latitude: breite, longitude: laenge });
      ort = adresse?.city ?? adresse?.subregion ?? undefined;
    } catch {
      // Ortsname ist nur schön, nicht nötig
    }
    return { status: 'erlaubt', breite, laenge, ort };
  } catch {
    return { status: fragen ? 'abgelehnt' : 'unbekannt' };
  }
}

/** Nächstgelegene Stadt aus unserer Liste (z. B. als Vorschlag beim Verkaufen) */
export function naechsteStadt(p: { breite: number; laenge: number }): Ort {
  const liste = ORTE['Österreich'];
  return liste.reduce((best, o) => (entfernungKm(p, o) < entfernungKm(p, best) ? o : best), liste[0]);
}
