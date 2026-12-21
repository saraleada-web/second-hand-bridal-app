// Impressum nach § 5 DDG und § 18 MStV (Betreiberin sitzt in Deutschland). Angaben in src/rechtliches.ts.
import { Rechtstext } from '../components/Rechtstext';
import { IMPRESSUM } from '../rechtliches';

export default function ImpressumSeite() {
  return <Rechtstext abschnitte={IMPRESSUM} />;
}
