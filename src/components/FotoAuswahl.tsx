// Fotos zum Artikel: aus der Galerie wählen oder direkt mit der Kamera aufnehmen.
// Nur Fotos (keine Videos), höchstens MAX_FOTOS Stück. Das erste Foto ist das Titelbild.
import * as ImagePicker from 'expo-image-picker';
import { useState } from 'react';
import { Alert, Image, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { farben, schrift } from '../theme';
import { KameraIcon } from './Icons';

export const MAX_FOTOS = 30;

// Hintergrund-Wahl pro Foto. Das echte Freistellen (alten Hintergrund entfernen) braucht eine
// Bilderkennung und kommt mit dem Server; bis dahin wird nur die Wahl gespeichert und als Vorschau gezeigt.
export const HINTERGRUENDE = [
  { name: 'Original', farbe: null },
  { name: 'Verblassen', farbe: null },
  { name: 'Zartrosa', farbe: '#F9E9EF' },
  { name: 'Weiß', farbe: '#FFFFFF' },
  { name: 'Elfenbein', farbe: '#F6EFE6' },
  { name: 'Hellgrau', farbe: '#EEEBEC' },
] as const;
export type Hintergrund = (typeof HINTERGRUENDE)[number]['name'];

type Props = {
  fotos: string[];
  aendern: (fotos: string[]) => void;
  /** gewählter Hintergrund je Foto (Adresse → Name) */
  hintergruende?: Record<string, Hintergrund>;
  hintergruendeAendern?: (h: Record<string, Hintergrund>) => void;
};

export function FotoAuswahl({ fotos, aendern, hintergruende = {}, hintergruendeAendern }: Props) {
  const frei = MAX_FOTOS - fotos.length;
  // Fotos, für die gerade der Hintergrund gewählt wird
  const [bearbeiten, setBearbeiten] = useState<string[]>([]);
  const [wahl, setWahl] = useState<Hintergrund>('Original');

  function neueFotos(uris: string[]) {
    aendern([...fotos, ...uris].slice(0, MAX_FOTOS));
    if (hintergruendeAendern && uris.length) {
      setWahl('Original');
      setBearbeiten(uris);
    }
  }

  function hintergrundUebernehmen() {
    const neu = { ...hintergruende };
    for (const u of bearbeiten) neu[u] = wahl;
    hintergruendeAendern?.(neu);
    setBearbeiten([]);
  }

  function keineErlaubnis(was: string) {
    Alert.alert(
      `Kein Zugriff auf ${was}`,
      `Damit du Fotos hinzufügen kannst, erlaube Happily Reloved bitte den Zugriff auf ${was} in den Einstellungen.`,
      [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Einstellungen öffnen', onPress: () => Linking.openSettings() },
      ],
    );
  }

  async function ausGalerie() {
    if (frei <= 0) return;
    // Erst um Zustimmung fragen, dann die Galerie öffnen
    const erlaubnis = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!erlaubnis.granted) return keineErlaubnis('deine Fotos');
    const ergebnis = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsMultipleSelection: true,
      selectionLimit: frei,
      quality: 0.8,
    });
    if (!ergebnis.canceled) neueFotos(ergebnis.assets.map((a) => a.uri));
  }

  async function mitKamera() {
    if (frei <= 0) return;
    const erlaubnis = await ImagePicker.requestCameraPermissionsAsync();
    if (!erlaubnis.granted) return keineErlaubnis('die Kamera');
    const ergebnis = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (!ergebnis.canceled) neueFotos([ergebnis.assets[0].uri]);
  }

  // Tippen auf die Kachel: erst wählen, ob Kamera oder Galerie
  function hinzufuegen() {
    if (frei <= 0) return;
    Alert.alert('Foto hinzufügen', undefined, [
      { text: 'Foto aufnehmen', onPress: mitKamera },
      { text: 'Aus Galerie auswählen', onPress: ausGalerie },
      { text: 'Abbrechen', style: 'cancel' },
    ]);
  }

  function entfernen(i: number) {
    aendern(fotos.filter((_, j) => j !== i));
  }

  function alsTitelbild(i: number) {
    aendern([fotos[i], ...fotos.filter((_, j) => j !== i)]);
  }

  // Tippen auf ein Foto: Titelbild oder Hintergrund ändern
  function fotoAntippen(i: number) {
    const optionen: { text: string; onPress?: () => void; style?: 'cancel' }[] = [];
    if (i > 0) optionen.push({ text: 'Als Titelbild', onPress: () => alsTitelbild(i) });
    if (hintergruendeAendern)
      optionen.push({ text: 'Hintergrund ändern', onPress: () => { setWahl(hintergruende[fotos[i]] ?? 'Original'); setBearbeiten([fotos[i]]); } });
    optionen.push({ text: 'Abbrechen', style: 'cancel' });
    Alert.alert('Foto', undefined, optionen);
  }

  const vorschau = bearbeiten[0];
  const gewaehlt = HINTERGRUENDE.find((h) => h.name === wahl)!;

  return (
    <View style={{ gap: 10 }}>
      {fotos.length === 0 ? (
        <Pressable style={[styles.kachel, styles.kachelGross]} onPress={hinzufuegen} accessibilityLabel="Foto hinzufügen">
          <KameraIcon farbe={farben.bordeaux} groesse={48} />
          <Text style={[styles.kachelText, { fontSize: 16 }]}>Foto hinzufügen</Text>
        </Pressable>
      ) : (
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
        {frei > 0 && (
          <Pressable style={styles.kachel} onPress={hinzufuegen} accessibilityLabel="Foto hinzufügen">
            <KameraIcon farbe={farben.bordeaux} />
            <Text style={styles.kachelText}>Foto hinzufügen</Text>
          </Pressable>
        )}
        {fotos.map((uri, i) => (
          <Pressable key={uri + i} onPress={() => fotoAntippen(i)}>
            <Image source={{ uri }} style={styles.foto} />
            {i === 0 && <Text style={styles.titelbild}>Titelbild</Text>}
            {hintergruende[uri] && hintergruende[uri] !== 'Original' && (
              <Text style={styles.hgMarke}>{hintergruende[uri]}</Text>
            )}
            <Pressable onPress={() => entfernen(i)} hitSlop={8} style={styles.weg} accessibilityLabel="Foto entfernen">
              <Text style={styles.wegText}>×</Text>
            </Pressable>
          </Pressable>
        ))}
      </ScrollView>
      )}
      <Text style={styles.klein}>
        {fotos.length} von {MAX_FOTOS} Fotos · nur Fotos, keine Videos
        {fotos.length > 1 ? ' · tippe ein Foto an für Titelbild oder Hintergrund' : ''}
      </Text>
      <Modal visible={bearbeiten.length > 0} transparent animationType="slide" onRequestClose={() => setBearbeiten([])}>
        <View style={styles.modalHintergrund}>
          <View style={styles.blatt}>
            <Text style={styles.blattTitel}>Hintergrund wählen</Text>
            <Text style={styles.klein}>
              {bearbeiten.length > 1 ? `Gilt für ${bearbeiten.length} Fotos. ` : ''}
              Der alte Hintergrund wird entfernt und durch einen ruhigen ersetzt, so wirkt dein Artikel schöner.
            </Text>
            {vorschau && (
              <View style={[styles.vorschau, { backgroundColor: gewaehlt.farbe ?? farben.flaeche }]}>
                <Image
                  source={{ uri: vorschau }}
                  style={[styles.vorschauBild, gewaehlt.farbe ? styles.vorschauFreigestellt : null]}
                  resizeMode="contain"
                />
                {wahl === 'Verblassen' && <View style={styles.verblassen} />}
              </View>
            )}
            <View style={styles.optionen}>
              {HINTERGRUENDE.map((h) => (
                <Pressable key={h.name} onPress={() => setWahl(h.name)} style={[styles.option, wahl === h.name && styles.optionAktiv]}>
                  <View style={[styles.punkt, { backgroundColor: h.farbe ?? (h.name === 'Verblassen' ? '#DDD5D8' : farben.weiss) }]} />
                  <Text style={styles.optionText}>{h.name}</Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.klein}>Vorschau: Das automatische Freistellen kommt mit dem Server, deine Wahl wird schon gespeichert.</Text>
            <Pressable style={styles.fertig} onPress={hintergrundUebernehmen}>
              <Text style={styles.fertigText}>Übernehmen</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  hgMarke: {
    position: 'absolute', right: 4, bottom: 4, backgroundColor: 'rgba(255,255,255,0.92)', color: farben.bordeaux,
    fontSize: 10, fontWeight: '600', paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: 'hidden',
  },
  modalHintergrund: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(30,20,24,0.35)' },
  blatt: { backgroundColor: farben.weiss, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, gap: 12 },
  blattTitel: { fontFamily: schrift.titel, fontSize: 24, color: farben.bordeaux },
  vorschau: { height: 260, borderRadius: 16, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  vorschauBild: { width: '100%', height: '100%' },
  vorschauFreigestellt: { width: '78%', height: '86%' },
  verblassen: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(255,255,255,0.35)' },
  optionen: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 38, borderRadius: 19,
    borderWidth: 1, borderColor: farben.linie,
  },
  optionAktiv: { borderColor: farben.bordeaux, backgroundColor: farben.bordeauxHell },
  punkt: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: farben.linie },
  optionText: { fontSize: 13, color: farben.text },
  fertig: { height: 50, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  fertigText: { color: farben.weiss, fontSize: 15, fontWeight: '600' },
  kachel: {
    width: 150, height: 200, borderRadius: 14, borderWidth: 1.5, borderStyle: 'dashed', borderColor: farben.bordeaux,
    backgroundColor: farben.bordeauxHell, alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  kachelGross: { width: '100%', height: 240 },
  kachelText: { color: farben.bordeaux, fontFamily: schrift.textMittel, fontSize: 13 },
  klein: { color: farben.grau, fontFamily: schrift.text, fontSize: 12 },
  foto: { width: 150, height: 200, borderRadius: 10, backgroundColor: farben.flaeche },
  titelbild: {
    position: 'absolute', left: 4, bottom: 4, backgroundColor: farben.bordeaux, color: farben.weiss,
    fontFamily: schrift.textMittel, fontSize: 10, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: 'hidden',
  },
  weg: {
    position: 'absolute', top: 4, right: 4, width: 22, height: 22, borderRadius: 11,
    backgroundColor: 'rgba(0,0,0,0.55)', alignItems: 'center', justifyContent: 'center',
  },
  wegText: { color: farben.weiss, fontSize: 15, lineHeight: 17 },
});
