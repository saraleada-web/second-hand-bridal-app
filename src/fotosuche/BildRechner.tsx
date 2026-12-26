// Unsichtbare Mini-Webseite, die Fotos auf dem Handy auswertet (für die Fotosuche).
// Sie startet erst, wenn sie gebraucht wird, und schließt sich danach wieder, damit sie keinen Speicher belegt.
import { Asset } from 'expo-asset';
import { File } from 'expo-file-system';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { alleAbbrechen, auftragFehler, auftragFertig, rechnerAnmelden } from './auftraege';
import { MODELL_TEILE } from './modellTeile';
import { RECHNER_CODE } from './rechnerCode';

const LEERLAUF_MS = 45_000;
const STUECK = 1_000_000; // Das Modell wird in Stücken übergeben (Länge durch 4 teilbar, wegen Base64)

const SEITE = `<!doctype html><html><head><meta charset="utf-8"></head><body><script>${RECHNER_CODE}
function melden(o) { window.ReactNativeWebView.postMessage(JSON.stringify(o)); }
var kette = Promise.resolve();
function auftrag(id, url) {
  kette = kette.then(function () { return fotoZuMerkmalen(url); }).then(
    function (m) { melden({ art: 'fertig', id: id, m: m }); },
    function (e) { melden({ art: 'fehler', id: id, grund: String(e && e.message || e) }); });
}
function start() {
  try { modellFertig(); melden({ art: 'bereit' }); } catch (e) { melden({ art: 'kaputt', grund: String(e) }); }
}
melden({ art: 'geladen' });
</script></body></html>`;

export function BildRechner() {
  const web = useRef<WebView<object>>(null);
  const [an, setAn] = useState(false);
  const bereit = useRef(false);
  const wartend = useRef<{ id: number; url: string }[]>([]);
  const laufend = useRef(0);
  const uhr = useRef<ReturnType<typeof setTimeout> | null>(null);

  const js = (code: string) => web.current?.injectJavaScript(`${code};true;`);
  const schicken = (a: { id: number; url: string }) => js(`auftrag(${a.id}, ${JSON.stringify(a.url)})`);

  useEffect(() => {
    const ab = rechnerAnmelden((a) => {
      if (uhr.current) clearTimeout(uhr.current);
      laufend.current++;
      if (bereit.current) schicken(a);
      else wartend.current.push(a);
      setAn(true);
    });
    return () => {
      ab();
      if (uhr.current) clearTimeout(uhr.current);
      alleAbbrechen('beendet');
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function aus(grund?: string) {
    bereit.current = false;
    wartend.current = [];
    laufend.current = 0;
    if (grund) alleAbbrechen(grund);
    setAn(false);
  }

  async function modellUebergeben() {
    try {
      for (const modul of MODELL_TEILE) {
        const datei = Asset.fromModule(modul);
        await datei.downloadAsync();
        const text = await new File(datei.localUri ?? datei.uri).base64();
        for (let i = 0; i < text.length; i += STUECK) js(`modellStueck("${text.slice(i, i + STUECK)}")`);
      }
      js('start()');
    } catch (e) {
      aus(e instanceof Error ? e.message : 'modell');
    }
  }

  function nachricht(roh: string) {
    const n = JSON.parse(roh) as { art: string; id: number; m: string; grund: string };
    if (n.art === 'geladen') modellUebergeben();
    else if (n.art === 'kaputt') aus(n.grund);
    else if (n.art === 'bereit') {
      bereit.current = true;
      wartend.current.forEach(schicken);
      wartend.current = [];
    } else {
      if (n.art === 'fertig') auftragFertig(n.id, n.m);
      else auftragFehler(n.id, n.grund);
      laufend.current--;
      if (laufend.current <= 0) uhr.current = setTimeout(() => aus(), LEERLAUF_MS);
    }
  }

  if (!an) return null;
  return (
    <View style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <WebView<object>
        ref={web}
        originWhitelist={['*']}
        source={{ html: SEITE }}
        onMessage={(e) => nachricht(e.nativeEvent.data)}
        onContentProcessDidTerminate={() => aus('speicher')}
        onRenderProcessGone={() => aus('speicher')}
      />
    </View>
  );
}
