// Im Browser (npx expo start --web) braucht es keine Mini-Webseite: der Code läuft direkt.
import { Asset } from 'expo-asset';
import { useEffect } from 'react';
import { auftragFehler, auftragFertig, rechnerAnmelden } from './auftraege';
import { MODELL_TEILE } from './modellTeile';
import { RECHNER_CODE } from './rechnerCode';

type Rechner = { stueck: (p: ArrayBuffer) => void; fertig: () => void; foto: (url: string) => Promise<string> };
let rechner: Promise<Rechner> | null = null;

function starten(): Promise<Rechner> {
  rechner ??= (async () => {
    const r: Rechner = new Function(`${RECHNER_CODE}; return { stueck: function (p) { stuecke.push(new Uint8Array(p)); }, fertig: modellFertig, foto: fotoZuMerkmalen };`)();
    for (const modul of MODELL_TEILE) r.stueck(await (await fetch(Asset.fromModule(modul).uri)).arrayBuffer());
    r.fertig();
    return r;
  })();
  return rechner;
}

export function BildRechner() {
  useEffect(
    () =>
      rechnerAnmelden(async (a) => {
        try {
          auftragFertig(a.id, await (await starten()).foto(a.url));
        } catch (e) {
          auftragFehler(a.id, String(e));
        }
      }),
    [],
  );
  return null;
}
