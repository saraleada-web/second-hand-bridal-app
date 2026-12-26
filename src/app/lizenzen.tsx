// Lizenzhinweise für Schriften, Symbole, Bilder und Software. Texte in src/rechtliches.ts.
import { Rechtstext } from '../components/Rechtstext';
import { LIZENZEN } from '../rechtliches';

export default function LizenzenSeite() {
  return <Rechtstext abschnitte={LIZENZEN} />;
}
