// Datenschutzerklärung (DSGVO). Texte in src/rechtliches.ts (Entwurf, vor dem Start prüfen lassen).
import { Rechtstext } from '../components/Rechtstext';
import { DATENSCHUTZ } from '../rechtliches';

export default function DatenschutzSeite() {
  return <Rechtstext abschnitte={DATENSCHUTZ} />;
}
