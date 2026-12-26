// Traumfinder: Foto vom Traumkleid zeigen, ähnliche Artikel aus der App sehen.
// Alles wird auf dem Handy gerechnet (src/fotosuche). Das Foto wird weder hochgeladen noch gespeichert,
// und eine Suche kostet nichts. Der Umkreis gilt wie überall in der App.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Link } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Image, Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { ArtikelKarte } from '../components/ArtikelKarte';
import { BuegelRing } from '../components/BuegelRing';
import { Chip } from '../components/Chip';
import { ArtikelZeichnung } from '../components/Icons';
import { LikePille } from '../components/LikePille';
import { UmkreisBubble } from '../components/UmkreisBubble';
import { Artikel, Kategorie, KATEGORIEN, preisText } from '../daten';
import { fotoMerkmale } from '../fotosuche/auftraege';
import { aehnlichste, FotoMerkmale, FOTOS_JE_ANZEIGE, hatMerkmale, kategorieErkennen, MODELL_VERSION } from '../fotosuche/merkmale';
import { farben, schrift } from '../theme';

const SPEICHER = `fotomerkmale-${MODELL_VERSION}`;
const NACHHOLEN = 30; // so viele Anzeigen ohne Merkmale beschreibt dieses Handy höchstens je Suche selbst
const VORNE = 5; // so viele stehen groß in der ersten Reihe
const MEHR = 20;

export default function Traumfinder() {
  const { alleArtikel, filter } = useAppZustand();
  const [foto, setFoto] = useState<string | null>(null);
  const [merkmale, setMerkmale] = useState<string | null>(null);
  const [kategorie, setKategorie] = useState<Kategorie>('Brautkleid');
  const [meldung, setMeldung] = useState<string | null>(null);
  // Merkmale fremder Anzeigen, die noch keine mitbringen: hier gerechnet und auf dem Handy gemerkt
  const [selbst, setSelbst] = useState<Record<string, FotoMerkmale>>({});
  const [holtNach, setHoltNach] = useState(false);
  const suche = useRef(0);

  useEffect(() => {
    AsyncStorage.getItem(SPEICHER).then((t) => t && setSelbst(JSON.parse(t)));
    return () => { suche.current++; }; // Seite zu: laufende Suche beenden
  }, []);

  const imUmkreis = useMemo(
    () => alleArtikel.filter((a) => a.echt && a.fotos?.length && a.status !== 'verkauft' && a.verkaeuferin !== 'Ich' && a.km <= filter.umkreisKm),
    [alleArtikel, filter.umkreisKm],
  );
  const treffer = useMemo(() => {
    if (!merkmale) return [];
    const mitMerkmalen = imUmkreis.map((a) => (hatMerkmale(a) ? a : { ...a, fotoMerkmale: selbst[a.id] }));
    return aehnlichste(merkmale, kategorie, mitMerkmalen).slice(0, VORNE + MEHR).map((t) => t.artikel);
  }, [merkmale, imUmkreis, kategorie, selbst]);

  // Anzeigen ohne Merkmale nach und nach selbst beschreiben, die Treffer füllen sich dabei auf
  useEffect(() => {
    if (!merkmale) return;
    const nr = ++suche.current;
    const fehlend = imUmkreis.filter((a) => a.kategorie === kategorie && !hatMerkmale(a) && !selbst[a.id]).slice(0, NACHHOLEN);
    if (!fehlend.length) return setHoltNach(false);
    setHoltNach(true);
    (async () => {
      for (const a of fehlend) {
        const m: string[] = [];
        for (const url of a.fotos!.slice(0, FOTOS_JE_ANZEIGE)) {
          const eines = await fotoMerkmale(url).catch(() => null);
          if (suche.current !== nr) return;
          if (eines) m.push(eines);
        }
        if (m.length) {
          setSelbst((alt) => {
            const neu = { ...alt, [a.id]: { v: MODELL_VERSION, m } };
            AsyncStorage.setItem(SPEICHER, JSON.stringify(neu));
            return neu;
          });
        }
      }
      setHoltNach(false);
    })();
    // "selbst" bewusst nicht dabei, sonst würde jede neue Beschreibung die Schleife neu starten
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [merkmale, kategorie, imUmkreis]);

  async function waehlen(kamera: boolean) {
    const erlaubnis = kamera ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!erlaubnis.granted) {
      const was = kamera ? 'die Kamera' : 'deine Fotos';
      Alert.alert(`Kein Zugriff auf ${was}`, `Erlaube Happily Reloved bitte den Zugriff auf ${was} in den Einstellungen.`, [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Einstellungen öffnen', onPress: () => Linking.openSettings() },
      ]);
      return;
    }
    const optionen: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.9 };
    const erg = kamera ? await ImagePicker.launchCameraAsync(optionen) : await ImagePicker.launchImageLibraryAsync(optionen);
    if (!erg.canceled && erg.assets[0]) suchen(erg.assets[0].uri);
  }

  async function suchen(uri: string) {
    setFoto(uri);
    setMerkmale(null);
    setMeldung(null);
    try {
      const bild = await ImageManipulator.manipulate(uri).resize({ width: 640 }).renderAsync();
      const klein = await bild.saveAsync({ format: SaveFormat.JPEG, compress: 0.9, base64: true });
      const m = await fotoMerkmale(`data:image/jpeg;base64,${klein.base64}`);
      setKategorie(kategorieErkennen(m));
      setMerkmale(m);
    } catch (e) {
      console.log('Fotosuche fehlgeschlagen:', e);
      setMeldung('Mit diesem Foto hat es nicht geklappt. Bitte probier es noch einmal oder nimm ein anderes.');
    }
  }

  const laeuft = !!foto && !merkmale && !meldung;
  const vorne = treffer.slice(0, VORNE);
  const rest = treffer.slice(VORNE);

  return (
    <ScrollView style={styles.seite} contentContainerStyle={styles.inhalt}>
      <View style={styles.kopf}>
        <BuegelRing groesse={merkmale ? 150 : 230}>
          {foto ? (
            <Image source={{ uri: foto }} style={styles.foto} accessibilityLabel="Dein Foto" />
          ) : (
            <ArtikelZeichnung kategorie="Brautkleid" farbe={farben.goldHell} groesse={150} />
          )}
          {laeuft && (
            <View style={styles.schleier}>
              <ActivityIndicator color={farben.bordeaux} size="large" />
            </View>
          )}
        </BuegelRing>

        {!foto && (
          <>
            <Text style={styles.titel}>Wie sieht dein Traum aus?</Text>
            <Text style={styles.text}>Zeig uns ein Foto von einem Kleid, Schuhen, einem Schleier oder Schmuck. Wir suchen Stücke, die ähnlich aussehen. Am besten klappt es, wenn nur eine Person oder nur der Artikel zu sehen ist.</Text>
          </>
        )}
        {laeuft && <Text style={styles.text}>Wir schauen uns dein Foto an …</Text>}
        {meldung && <Text style={styles.meldung}>{meldung}</Text>}

        {!laeuft && (
          <View style={styles.knoepfe}>
            <Pressable style={[styles.knopf, !merkmale && styles.knopfVoll]} onPress={() => waehlen(false)} accessibilityRole="button">
              <Text style={[styles.knopfText, !merkmale && { color: farben.weiss }]}>{foto ? 'Anderes Foto' : 'Foto auswählen'}</Text>
            </Pressable>
            <Pressable style={styles.knopf} onPress={() => waehlen(true)} accessibilityRole="button">
              <Text style={styles.knopfText}>Aufnehmen</Text>
            </Pressable>
          </View>
        )}
        {!merkmale && <Text style={styles.hinweis}>Dein Foto bleibt auf deinem Handy. Wir laden es nicht hoch und speichern es nicht.</Text>}
      </View>

      {merkmale && (
        <>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rand} contentContainerStyle={styles.chips}>
            {KATEGORIEN.map((k) => (
              <Chip key={k} text={k} aktiv={k === kategorie} onPress={() => setKategorie(k)} />
            ))}
          </ScrollView>

          {vorne.length > 0 && (
            <View style={styles.abschnitt}>
              <View style={styles.zeile}>
                <Text style={styles.zwischen}>Deinem Traum am nächsten</Text>
                <UmkreisBubble />
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.rand} contentContainerStyle={styles.reihe}>
                {vorne.map((a) => <GrosseKarte key={a.id} artikel={a} />)}
              </ScrollView>
            </View>
          )}
          {rest.length > 0 && (
            <View style={styles.abschnitt}>
              <Text style={styles.zwischen}>Könnte dir auch gefallen</Text>
              <View style={styles.raster}>
                {rest.map((a) => <View key={a.id} style={styles.haelfte}><ArtikelKarte artikel={a} /></View>)}
              </View>
            </View>
          )}
          {holtNach && (
            <View style={styles.nachholen}>
              <ActivityIndicator color={farben.bordeaux} />
              <Text style={styles.hinweis}>Wir schauen noch weitere Anzeigen durch …</Text>
            </View>
          )}
          {!treffer.length && !holtNach && (
            <View style={[styles.kopf, { gap: 12 }]}>
              <Text style={styles.text}>In deinem Umkreis gibt es hier gerade nichts Ähnliches. Vergrößere den Umkreis oder wähle oben eine andere Kategorie.</Text>
              <UmkreisBubble />
            </View>
          )}
        </>
      )}
    </ScrollView>
  );
}

/** Große Karte im Hochformat für die besten Treffer */
function GrosseKarte({ artikel }: { artikel: Artikel }) {
  return (
    <Link href={`/artikel/${artikel.id}`} asChild>
      <Pressable style={styles.gross} accessibilityLabel={`${artikel.titel}, ${preisText(artikel.preis)}`}>
        <Image source={{ uri: artikel.fotos![0] }} style={styles.grossBild} />
        <LikePille artikel={artikel} />
        <View style={styles.grossText}>
          <Text style={styles.grossTitel} numberOfLines={1}>{artikel.titel}</Text>
          <View style={styles.zeile}>
            <Text style={styles.preis}>{preisText(artikel.preis)}</Text>
            <Text style={styles.hinweis}>{artikel.km} km</Text>
          </View>
        </View>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: 20, paddingBottom: 60, gap: 24 },
  kopf: { alignItems: 'center', gap: 16 },
  foto: { width: '100%', height: '100%' },
  schleier: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.6)' },
  titel: { fontFamily: schrift.titel, fontSize: 30, lineHeight: 34, color: farben.bordeaux, textAlign: 'center' },
  text: { fontSize: 15, lineHeight: 22, color: farben.text, textAlign: 'center', maxWidth: 320 },
  meldung: { fontSize: 14, lineHeight: 20, color: farben.warnung, textAlign: 'center' },
  hinweis: { fontSize: 13, lineHeight: 18, color: farben.grau, textAlign: 'center' },
  knoepfe: { flexDirection: 'row', gap: 10 },
  knopf: {
    minHeight: 48, paddingHorizontal: 20, borderRadius: 14, borderWidth: 1, borderColor: farben.bordeaux,
    alignItems: 'center', justifyContent: 'center',
  },
  knopfVoll: { backgroundColor: farben.bordeaux },
  knopfText: { color: farben.bordeaux, fontSize: 15, fontWeight: '600' },
  rand: { marginHorizontal: -20 },
  chips: { gap: 8, paddingHorizontal: 20 },
  abschnitt: { gap: 12 },
  zeile: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  zwischen: { flexShrink: 1, fontFamily: schrift.titel, fontSize: 24, lineHeight: 28, color: farben.text },
  reihe: { gap: 14, paddingHorizontal: 20 },
  gross: { width: 230, borderRadius: 22, backgroundColor: farben.weiss, borderWidth: 1, borderColor: farben.linie, overflow: 'hidden' },
  grossBild: { width: '100%', height: 300 },
  grossText: { padding: 14, gap: 4 },
  grossTitel: { fontFamily: schrift.titel, fontSize: 19, color: farben.text },
  preis: { fontSize: 16, fontWeight: '600', color: farben.bordeaux },
  raster: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 18 },
  haelfte: { width: '48%' },
  nachholen: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10 },
});
