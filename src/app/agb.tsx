// Nutzungsbedingungen (AGB). Texte in src/rechtliches.ts (Entwurf, vor dem Start prüfen lassen).
import { Rechtstext } from '../components/Rechtstext';
import { AGB } from '../rechtliches';

export default function AgbSeite() {
  return <Rechtstext abschnitte={AGB} />;
}
