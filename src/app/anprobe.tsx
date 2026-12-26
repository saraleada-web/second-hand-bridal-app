// Virtuelle Anprobe: eigenes Foto wählen, Artikel wählen, "anprobieren".
// Die echte KI-Anprobe läuft über die Server-Funktion "anprobe" (FASHN), siehe src/anprobeDienst.ts.
// Das Guthaben liegt auf dem Server (Tabelle anprobe_guthaben). Geht nur mit Konto und nur bei echten
// Anzeigen mit Foto. Brautunterwäsche & Lingerie kann man bewusst NICHT anprobieren.
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { router, useLocalSearchParams } from 'expo-router';
import { ComponentRef, useEffect, useRef, useState } from 'react';
import { captureRef } from 'react-native-view-shot';
import { ActivityIndicator, Alert, Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { anprobenGuthabenLaden, anprobieren } from '../anprobeDienst';

const MAX_LOOK = 4; // Look kombinieren: bis zu 4 Teile, kostet trotzdem nur 1 Anprobe
import { useKonto } from '../konto';
import { useAppZustand } from '../appZustand';
import { ArtikelMini } from '../components/ArtikelMini';
import { PremiumFenster } from '../components/PremiumFenster';
import { AnprobenPakete } from '../components/AnprobenPakete';
import { AnprobeVorschau, AnprobeVorschauLink } from '../components/AnprobeVorschau';
import { Artikel } from '../daten';
import { farben, schrift } from '../theme';

/** Alles, was es zu kaufen gibt, außer Unterwäsche */
function anprobierbar(a: Artikel) {
  return a.schmuck?.art !== 'Brautunterwäsche & Lingerie';
}

export default function Anprobe() {
  const { alleArtikel, favoriten, mappen, premium, anprobenGuthaben: gekauft, standNeuLaden } = useAppZustand();
  const { session } = useKonto();
  // Guthaben vom Server (null = wird noch geladen)
  const [anprobenGuthaben, setGuthaben] = useState<number | null>(null);
  const [laeuft, setLaeuft] = useState(false);
  const [ergebnisBild, setErgebnisBild] = useState<string | null>(null);
  const [originalZeigen, setOriginalZeigen] = useState(false);
  const [meldung, setMeldung] = useState<string | null>(null);
  const [technik, setTechnik] = useState<string | null>(null);
  // Sekunden seit dem Start, damit man sieht, dass noch etwas passiert
  const [sekunden, setSekunden] = useState(0);
  useEffect(() => {
    if (!laeuft) { setSekunden(0); return; }
    const t = setInterval(() => setSekunden((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [laeuft]);

  useEffect(() => {
    if (session) anprobenGuthabenLaden().then(setGuthaben).catch(() => setGuthaben(0));
    else setGuthaben(0);
  }, [session, gekauft]); // auch neu laden, wenn gerade etwas gekauft wurde
  // Zustimmung, dass das Foto an FASHN geht (je Konto auf diesem Handy gemerkt, jederzeit widerrufbar).
  // Apple verlangt das ausdrücklich, bevor persönliche Daten an eine fremde KI gehen (Richtlinie 5.1.2 i).
  const zustimmungsName = `anprobe-fashn-ok-${session?.user.id ?? ''}`;
  const [fashnOk, setFashnOk] = useState(false);
  useEffect(() => {
    AsyncStorage.getItem(zustimmungsName).then((w) => setFashnOk(w === 'ja')).catch(() => {});
  }, [zustimmungsName]);
  const zustimmungFragen = (danach: () => void) =>
    Alert.alert(
      'Darf dein Foto an FASHN gehen?',
      'Für die virtuelle Anprobe schicken wir dein Foto und das Artikelfoto an unseren Dienstleister FASHN (London). Dort erzeugt eine KI das Bild. Dein Foto wird nach der Anfrage gelöscht und nicht zum Trainieren der KI genutzt.',
      [
        { text: 'Zustimmen', onPress: () => { setFashnOk(true); AsyncStorage.setItem(zustimmungsName, 'ja').catch(() => {}); danach(); } },
        { text: 'Datenschutz lesen', onPress: () => router.push('/datenschutz') },
        { text: 'Nicht zustimmen', style: 'cancel' },
      ],
    );
  const zustimmungWiderrufen = () => {
    setFashnOk(false);
    AsyncStorage.removeItem(zustimmungsName).catch(() => {});
    Alert.alert('Zustimmung widerrufen', 'Vor deiner nächsten Anprobe fragen wir dich wieder.');
  };
  const [premiumOffen, setPremiumOffen] = useState(false);
  const [paketeOffen, setPaketeOffen] = useState(false);
  const [vorschauOffen, setVorschauOffen] = useState(false);
  // Kommt man über ••• aus einem Ordner, ist der Artikel schon ausgewählt
  const { artikel: vorauswahl } = useLocalSearchParams<{ artikel?: string }>();
  const [foto, setFoto] = useState<string | null>(null);
  const [gewaehlt, setGewaehlt] = useState<string | null>(vorauswahl ?? null);
  // Welches Foto je Artikel soll anprobiert werden? (0 = Titelbild)
  const [fotoNrJe, setFotoNrJe] = useState<Record<string, number>>({});
  // Look kombinieren: mehrere Teile (Kleid, Schuhe, Schmuck ...) in einer Anprobe
  const [lookModus, setLookModus] = useState(false);
  const [look, setLook] = useState<string[]>(vorauswahl ? [vorauswahl] : []);
  const collageRef = useRef<ComponentRef<typeof View>>(null);
  const [geladen, setGeladen] = useState<Record<string, boolean>>({});

  // Zum Anprobieren: nur die engere Auswahl und die Favoriten (ohne Unterwäsche)
  const zuArtikeln = (ids: string[]) =>
    ids.map((id) => alleArtikel.find((a) => a.id === id)).filter((a): a is Artikel => !!a && anprobierbar(a));
  const engere = zuArtikeln(mappen.find((m) => m.art === 'engere')?.eintraege.map((e) => e.artikelId) ?? []);
  const favs = zuArtikeln(favoriten).filter((a) => !engere.some((e) => e.id === a.id));
  const gruppen = [
    { titel: 'Engere Auswahl', liste: engere },
    { titel: 'Favoriten', liste: favs },
  ].filter((g) => g.liste.length > 0);
  // Auch ein vorausgewählter Artikel (aus der Artikelseite oder einem Ordner) soll erscheinen
  const extra = vorauswahl && ![...engere, ...favs].some((a) => a.id === vorauswahl) ? zuArtikeln([vorauswahl]) : [];
  if (extra.length) gruppen.unshift({ titel: 'Ausgewählt', liste: extra });
  const alleWahl = [...engere, ...favs, ...extra];
  const artikel = alleWahl.find((a) => a.id === gewaehlt);
  // Die Teile, die anprobiert werden
  const teile: Artikel[] = lookModus
    ? look.map((id) => alleWahl.find((a) => a.id === id)).filter((a): a is Artikel => !!a)
    : artikel ? [artikel] : [];
  const fotoVon = (a: Artikel) => a.fotos?.[fotoNrJe[a.id] ?? 0] ?? a.fotos?.[0];

  function antippen(a: Artikel) {
    setGewaehlt(a.id);
    setErgebnisBild(null);
    setMeldung(null);
    if (!lookModus) return;
    if (look.includes(a.id)) setLook(look.filter((id) => id !== a.id));
    else if (look.length >= MAX_LOOK) Alert.alert('Höchstens 4 Teile', 'Für einen Look kannst du bis zu 4 Teile kombinieren.');
    else setLook([...look, a.id]);
  }

  const fotoWaehlen = () =>
    Alert.alert('Foto von dir', 'Am besten ein Foto von vorne, auf dem du von Kopf bis Fuß zu sehen bist, bei gutem Licht. Das ganze Foto wird verwendet, nichts wird abgeschnitten.', [
      { text: 'Kamera', onPress: () => holen('kamera') },
      { text: 'Galerie', onPress: () => holen('galerie') },
      { text: 'Abbrechen', style: 'cancel' },
    ]);

  async function holen(quelle: 'kamera' | 'galerie') {
    const erlaubnis = quelle === 'kamera'
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!erlaubnis.granted) {
      Alert.alert('Kein Zugriff', 'Du kannst den Zugriff jederzeit in den Einstellungen deines iPhones erlauben.');
      return;
    }
    const r = quelle === 'kamera'
      ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 })
      : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!r.canceled && r.assets[0]) {
      setFoto(r.assets[0].uri);
      setErgebnisBild(null);
      setMeldung(null);
    }
  }

  // Ohne Konto geht die Anprobe nicht (das Guthaben hängt am Konto)
  if (!session) {
    return (
      <ScrollView contentContainerStyle={styles.inhalt}>
        <View style={styles.premiumBox}>
          <Text style={{ fontSize: 40 }}>✨</Text>
          <Text style={styles.premiumTitel}>Sieh dich schon im Traumkleid</Text>
          <Text style={[styles.text, { textAlign: 'center' }]}>Für die virtuelle Anprobe brauchst du ein Konto. Melde dich im Profil an oder registriere dich.</Text>
          <AnprobeVorschauLink onPress={() => setVorschauOffen(true)} />
        </View>
        <AnprobeVorschau sichtbar={vorschauOffen} schliessen={() => setVorschauOffen(false)} />
      </ScrollView>
    );
  }

  if (anprobenGuthaben === null) {
    return <View style={[styles.inhalt, { flex: 1, justifyContent: 'center' }]}><ActivityIndicator color={farben.bordeaux} /></View>;
  }

  const echtMitFoto = (a: Artikel) => a.echt === true && (a.fotos?.length ?? 0) > 0;
  const kannAnprobieren = teile.length >= (lookModus ? 2 : 1) && teile.every(echtMitFoto);
  const ohneFoto = teile.find((a) => !echtMitFoto(a));

  /** Collage aus allen Artikelfotos (FASHN braucht den ganzen Look auf einem Bild) */
  async function collageMachen(): Promise<string> {
    const uris = teile.map((a) => fotoVon(a)!);
    for (let i = 0; i < 50 && !uris.every((u) => geladen[u]); i++) await new Promise((r) => setTimeout(r, 100));
    return captureRef(collageRef, { format: 'jpg', quality: 0.9, result: 'data-uri', width: 900, height: 1200 });
  }

  async function los() {
    if (!foto || !kannAnprobieren) return;
    if (anprobenGuthaben === 0) { setPaketeOffen(true); return; }
    if (!fashnOk) { zustimmungFragen(anprobeStarten); return; }
    await anprobeStarten();
  }

  async function anprobeStarten() {
    if (!foto) return;
    setLaeuft(true);
    setMeldung(null);
    setTechnik(null);
    let collage: string | undefined;
    if (teile.length > 1) {
      try {
        collage = await collageMachen();
      } catch (e) {
        setLaeuft(false);
        setMeldung('Die Fotos für deinen Look konnten nicht vorbereitet werden. Bitte probier es noch einmal.');
        setTechnik(e instanceof Error ? e.message : String(e));
        return;
      }
    }
    const r = await anprobieren(teile.map((a) => ({ artikelId: a.id, fotoNr: fotoNrJe[a.id] ?? 0 })), foto, collage);
    setLaeuft(false);
    standNeuLaden();
    if (r.ok) {
      setErgebnisBild(r.bild);
      setOriginalZeigen(false);
      setGuthaben(r.guthaben);
    } else {
      setMeldung(r.meldung);
      setTechnik(r.technik ?? null);
      if (r.guthaben !== undefined) setGuthaben(r.guthaben);
    }
  }

  // Die virtuelle Anprobe gibt es mit Premium oder Gold (oder mit Guthaben auf dem Server)
  if (!premium && anprobenGuthaben === 0) {
    return (
      <ScrollView contentContainerStyle={styles.inhalt}>
        <View style={styles.premiumBox}>
          <Text style={{ fontSize: 40 }}>✨</Text>
          <Text style={styles.premiumTitel}>Sieh dich schon im Traumkleid</Text>
          <Text style={[styles.text, { textAlign: 'center' }]}>
            Lade ein Foto von dir hoch und probiere Brautkleider, Schuhe und Schmuck aus deiner engeren Auswahl virtuell an.
          </Text>
          <AnprobeVorschauLink onPress={() => setVorschauOffen(true)} />
          <Text style={styles.premiumEtikett}>PREMIUM & GOLD</Text>
          <Pressable style={styles.premiumKnopf} onPress={() => setPremiumOffen(true)}>
            <Text style={styles.premiumKnopfText}>Pakete ansehen</Text>
          </Pressable>
        </View>
        <PremiumFenster sichtbar={premiumOffen} schliessen={() => setPremiumOffen(false)} grund="anprobe" />
        <AnprobeVorschau sichtbar={vorschauOffen} schliessen={() => setVorschauOffen(false)} />
      </ScrollView>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.inhalt}>
      <Text style={styles.text}>
        Probiere Kleider, Schuhe, Schmuck und Accessoires virtuell an: Lade ein Foto von dir hoch und wähle einen Artikel.
      </Text>
      <Text style={styles.klein}>Nur eigene Fotos oder mit Einwilligung, ab 18 und normal angezogen. Keine Nackt- oder Unterwäschefotos.</Text>

      <AnprobenPakete sichtbar={paketeOffen} schliessen={() => setPaketeOffen(false)} />

      <Text style={styles.schritt}>1. Dein Foto</Text>
      <Pressable style={styles.fotoFeld} onPress={fotoWaehlen}>
        {foto ? (
          <>
            <Image source={{ uri: ergebnisBild && !originalZeigen ? ergebnisBild : foto }} style={styles.voll} resizeMode="contain" />
            {ergebnisBild && <Text style={styles.vorschauEtikett}>{originalZeigen ? 'Dein Foto' : '✨ KI-Anprobe'}</Text>}
            {laeuft && (
              <View style={styles.ueberlagerung}>
                <ActivityIndicator color={farben.weiss} size="large" />
                <Text style={styles.ladeText}>✨ Einen Moment … das kann bis zu einer Minute dauern{sekunden > 0 ? ` (${sekunden} s)` : ''}</Text>
              </View>
            )}
          </>
        ) : (
          <Text style={styles.fotoText}>＋ Foto von dir hinzufügen</Text>
        )}
      </Pressable>

      <Text style={styles.klein}>Dein Foto bleibt privat. Es wird nur für deine Anprobe an unseren Dienstleister FASHN geschickt, nirgends gezeigt und danach gelöscht. Mehr dazu im Datenschutz.</Text>
      {fashnOk && <Text style={[styles.klein, { color: farben.bordeaux }]} onPress={zustimmungWiderrufen}>Zustimmung für FASHN widerrufen</Text>}

      <Text style={styles.schritt}>2. Was möchtest du anprobieren?</Text>
      <View style={styles.modusZeile}>
        <Pressable onPress={() => { setLookModus(false); setErgebnisBild(null); }} style={[styles.modus, !lookModus && styles.modusAktiv]}>
          <Text style={[styles.modusText, !lookModus && styles.modusTextAktiv]}>Ein Teil</Text>
        </Pressable>
        <Pressable
          onPress={() => { setLookModus(true); setErgebnisBild(null); if (look.length === 0 && gewaehlt) setLook([gewaehlt]); }}
          style={[styles.modus, lookModus && styles.modusAktiv]}
        >
          <Text style={[styles.modusText, lookModus && styles.modusTextAktiv]}>✨ Look kombinieren</Text>
        </Pressable>
      </View>
      {lookModus && (
        <Text style={styles.klein}>
          Wähle 2 bis {MAX_LOOK} Teile, zum Beispiel Kleid, Schuhe und Schmuck. Der ganze Look kostet nur eine Anprobe. Gewählt: {look.length} von {MAX_LOOK}.
        </Text>
      )}
      {gruppen.length === 0 ? (
        <View style={styles.leer}>
          <Text style={styles.text}>Speichere zuerst Lieblingsstücke mit dem Herz oder lege sie in deine engere Auswahl. Dann kannst du sie hier anprobieren.</Text>
          <Pressable onPress={() => router.navigate('/')}>
            <Text style={styles.link}>Zum Entdecken ›</Text>
          </Pressable>
        </View>
      ) : (
        gruppen.map((g) => (
          <View key={g.titel} style={{ gap: 6 }}>
            <Text style={styles.gruppe}>{g.titel}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 10 }}>
              {g.liste.map((a) => (
                <Pressable key={a.id} onPress={() => antippen(a)} style={[styles.wahl, (lookModus ? look.includes(a.id) : gewaehlt === a.id) && styles.wahlAktiv]}>
                  {lookModus && look.includes(a.id) && <Text style={styles.lookNr}>{look.indexOf(a.id) + 1}</Text>}
                  <ArtikelMini artikel={a} groesse={88} rund={10} />
                  <Text style={styles.wahlText} numberOfLines={1}>{a.titel}</Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        ))
      )}

      {/* Hat der Artikel mehrere Fotos, wählt die Käuferin selbst, welches anprobiert wird */}
      {artikel && echtMitFoto(artikel) && (artikel.fotos?.length ?? 0) > 1 && (!lookModus || look.includes(artikel.id)) && (
        <View style={{ gap: 6 }}>
          <Text style={styles.gruppe}>Welches Foto von „{artikel.titel}“?</Text>
          <Text style={styles.klein}>Am besten eines, auf dem das ganze Teil von vorne zu sehen ist.</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
            {artikel.fotos!.map((uri, i) => (
              <Pressable key={uri + i} onPress={() => { setFotoNrJe({ ...fotoNrJe, [artikel.id]: i }); setErgebnisBild(null); }} style={[styles.fotoWahl, (fotoNrJe[artikel.id] ?? 0) === i && styles.fotoWahlAktiv]}>
                <Image source={{ uri }} style={styles.fotoWahlBild} />
              </Pressable>
            ))}
          </ScrollView>
        </View>
      )}

      {ohneFoto && (
        <View style={styles.hinweis}>
          <Text style={styles.text}>„{ohneFoto.titel}“ ist ein Beispiel ohne echtes Foto. Die virtuelle Anprobe funktioniert mit echten Anzeigen, die Fotos haben.</Text>
        </View>
      )}

      {/* Collage für „Look kombinieren“: alle gewählten Artikelfotos auf einem Bild (geht so an die KI) */}
      {lookModus && teile.length > 1 && teile.every(echtMitFoto) && (
        <View style={{ alignItems: 'center', gap: 6 }}>
        <Text style={styles.gruppe}>Dein Look</Text>
        <View ref={collageRef} collapsable={false} style={styles.collage} pointerEvents="none">
          {teile.map((a) => {
            const uri = fotoVon(a)!;
            return (
              <View key={a.id} style={teile.length === 2 ? styles.collageHalb : styles.collageViertel}>
                <Image source={{ uri }} style={styles.voll} resizeMode="contain" onLoadEnd={() => setGeladen((g) => ({ ...g, [uri]: true }))} />
              </View>
            );
          })}
        </View>
        </View>
      )}

      {/* Guthaben: wie viele Anproben sind noch übrig? */}
      {anprobenGuthaben > 0 ? (
        <Pressable style={styles.guthaben} onPress={() => setPaketeOffen(true)}>
          <Text style={styles.guthabenText}>✨ Noch {anprobenGuthaben} {anprobenGuthaben === 1 ? 'Anprobe' : 'Anproben'}</Text>
          <Text style={styles.link}>Mehr holen ›</Text>
        </Pressable>
      ) : (
        <View style={styles.leerBox}>
          <Text style={styles.leerTitel}>Deine Anproben sind aufgebraucht 💍</Text>
          <Text style={[styles.text, { textAlign: 'center' }]}>Hol dir neue und probier weiter, bis es Klick macht.</Text>
          <Pressable style={styles.premiumKnopf} onPress={() => setPaketeOffen(true)}>
            <Text style={styles.premiumKnopfText}>Anproben-Paket holen</Text>
          </Pressable>
        </View>
      )}
      {/* Jede Anprobe verbraucht eine aus dem Guthaben; ist keine mehr da, kommen die Pakete */}
      <Pressable
        style={[styles.knopf, (!foto || !kannAnprobieren || laeuft) && { opacity: 0.4 }]}
        disabled={!foto || !kannAnprobieren || laeuft}
        onPress={los}
      >
        <Text style={styles.knopfText}>{laeuft ? 'Wird angeprobiert …' : ergebnisBild ? '✨ Noch einmal anprobieren' : lookModus ? '✨ Look anprobieren' : '✨ Anprobieren'}</Text>
      </Pressable>

      {ergebnisBild && (
        <Pressable onPress={() => setOriginalZeigen(!originalZeigen)} style={{ alignSelf: 'center' }}>
          <Text style={styles.link}>{originalZeigen ? 'Anprobe zeigen' : 'Mein Foto zeigen'}</Text>
        </Pressable>
      )}

      {meldung && (
        <View style={styles.hinweis}>
          <Text style={styles.text}>{meldung}</Text>
          {technik && <Text style={[styles.klein, { marginTop: 6 }]}>Technischer Hinweis: {technik}</Text>}
        </View>
      )}

      {ergebnisBild && (
        <Text style={styles.klein}>Das Bild ist KI-generiert und zeigt ungefähr, wie der Artikel an dir aussehen könnte. Farben, Passform und Länge können in echt abweichen.</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  guthaben: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 12, borderRadius: 14, backgroundColor: farben.bordeauxHell },
  guthabenText: { fontFamily: schrift.textMittel, fontSize: 15, color: farben.bordeaux },
  leerBox: { alignItems: 'center', gap: 10, padding: 16, borderRadius: 16, borderWidth: 1.5, borderColor: farben.gold, backgroundColor: farben.bordeauxHell },
  leerTitel: { fontFamily: schrift.titel, fontSize: 22, color: farben.bordeaux, textAlign: 'center' },
  premiumBox: {
    alignItems: 'center', gap: 12, padding: 24, borderRadius: 22, backgroundColor: farben.bordeauxHell,
    borderWidth: 1.5, borderColor: farben.gold, marginTop: 12,
  },
  premiumTitel: { fontFamily: schrift.titel, fontSize: 26, color: farben.bordeaux, textAlign: 'center' },
  premiumEtikett: { fontFamily: schrift.textMittel, fontSize: 11, letterSpacing: 2.5, color: farben.gold },
  premiumKnopf: { height: 52, alignSelf: 'stretch', borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  premiumKnopfText: { color: farben.weiss, fontSize: 16, fontFamily: schrift.textMittel },
  inhalt: { padding: 20, gap: 14, paddingBottom: 48 },
  text: { fontSize: 14, lineHeight: 20, color: farben.text },
  klein: { fontSize: 12, lineHeight: 17, color: farben.grau },
  schritt: { fontFamily: schrift.titel, fontSize: 20, color: farben.text, marginTop: 6 },
  fotoFeld: {
    height: 380, borderRadius: 18, borderWidth: 1.5, borderStyle: 'dashed', borderColor: farben.bordeaux,
    backgroundColor: farben.bordeauxHell, alignItems: 'center', justifyContent: 'center', overflow: 'hidden',
  },
  voll: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  ueberlagerung: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(185,76,114,0.45)' },
  vorschauEtikett: {
    position: 'absolute', bottom: 12, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.9)', fontSize: 11, color: farben.grau, fontWeight: '600',
  },
  ladeText: { color: farben.weiss, fontSize: 14, fontWeight: '600', marginTop: 10, textAlign: 'center', paddingHorizontal: 20 },
  fotoText: { fontSize: 15, color: farben.bordeaux, fontWeight: '600' },
  modusZeile: { flexDirection: 'row', backgroundColor: farben.flaeche, borderRadius: 14, padding: 4 },
  modus: { flex: 1, height: 38, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  modusAktiv: { backgroundColor: farben.weiss },
  modusText: { fontSize: 14, color: farben.grau, fontWeight: '600' },
  modusTextAktiv: { color: farben.bordeaux },
  lookNr: {
    position: 'absolute', top: 2, right: 2, zIndex: 2, width: 22, height: 22, borderRadius: 11, overflow: 'hidden',
    backgroundColor: farben.bordeaux, color: farben.weiss, fontSize: 12, fontWeight: '700', textAlign: 'center', lineHeight: 22,
  },
  collage: { width: 240, height: 320, borderRadius: 4, borderWidth: 1, borderColor: farben.linie, backgroundColor: '#FFFFFF', flexDirection: 'row', flexWrap: 'wrap', overflow: 'hidden' },
  collageHalb: { width: '50%', height: '100%' },
  collageViertel: { width: '50%', height: '50%' },
  fotoWahl: { padding: 3, borderRadius: 12, borderWidth: 2, borderColor: 'transparent' },
  fotoWahlAktiv: { borderColor: farben.bordeaux },
  fotoWahlBild: { width: 66, height: 88, borderRadius: 9, backgroundColor: farben.flaeche },
  wahl: { width: 100, padding: 6, gap: 4, borderRadius: 14, borderWidth: 1.5, borderColor: 'transparent' },
  wahlAktiv: { borderColor: farben.bordeaux, backgroundColor: farben.weiss },
  wahlText: { fontSize: 12, color: farben.text },
  leer: { backgroundColor: farben.bordeauxHell, borderRadius: 14, padding: 14, gap: 8 },
  link: { fontSize: 14, color: farben.bordeaux, fontWeight: '600' },
  gruppe: { fontSize: 13, fontWeight: '600', color: farben.grau },
  herz: { position: 'absolute', top: 10, left: 12, fontSize: 13, color: farben.bordeaux },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontWeight: '600' },
  hinweis: { backgroundColor: farben.goldHell, borderRadius: 14, padding: 14 },
});
