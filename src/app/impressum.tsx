// Impressum (Offenlegung nach § 5 ECG und § 25 MedienG). Angaben in src/rechtliches.ts ausfüllen.
import { Rechtstext } from '../components/Rechtstext';
import { IMPRESSUM } from '../rechtliches';

export default function ImpressumSeite() {
  return <Rechtstext abschnitte={IMPRESSUM} />;
}
