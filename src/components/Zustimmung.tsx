// Zustimmung zu AGB und Datenschutz: Pflicht-Kästchen (nicht vorangekreuzt) mit Links zu beiden Texten.
// Gespeichert wird beim Konto (Benutzer-Metadaten bei Supabase): Zeitpunkt und Fassung der Texte.
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useKonto } from '../konto';
import { AGB, DATENSCHUTZ } from '../rechtliches';
import { farben, schrift } from '../theme';
import { LogoZeichen } from './Logo';
import { Rechtstext } from './Rechtstext';

/** Das Kästchen mit Text und Links, wiederverwendbar (Registrierung und Zustimmungsseite) */
export function ZustimmungsKaestchen({ an, setAn }: { an: boolean; setAn: (b: boolean) => void }) {
  const [text, setText] = useState<'agb' | 'datenschutz' | null>(null);
  return (
    <>
      <Pressable style={styles.zeile} onPress={() => setAn(!an)} accessibilityRole="checkbox" accessibilityState={{ checked: an }} hitSlop={6}>
        <View style={[styles.kaestchen, an && styles.kaestchenAn]}>{an && <Text style={styles.haken}>✓</Text>}</View>
        <Text style={styles.text}>
          Ich akzeptiere die{' '}
          <Text style={styles.link} onPress={() => setText('agb')}>Nutzungsbedingungen (AGB)</Text> und habe die{' '}
          <Text style={styles.link} onPress={() => setText('datenschutz')}>Datenschutzerklärung</Text> zur Kenntnis genommen.
        </Text>
      </Pressable>
      <Modal visible={!!text} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setText(null)}>
        <View style={{ flex: 1, backgroundColor: farben.hintergrund }}>
          <View style={styles.modalKopf}>
            <Text style={styles.modalTitel}>{text === 'agb' ? 'Nutzungsbedingungen (AGB)' : 'Datenschutz'}</Text>
            <Text style={styles.link} onPress={() => setText(null)}>Fertig</Text>
          </View>
          <Rechtstext abschnitte={text === 'agb' ? AGB : DATENSCHUTZ} />
        </View>
      </Modal>
    </>
  );
}

/** Eigene Seite für Konten ohne gespeicherte Zustimmung (z. B. erste Anmeldung mit Apple oder neue Fassung der Texte) */
export function ZustimmungSeite() {
  const { zustimmungSpeichern, abmelden } = useKonto();
  const [an, setAn] = useState(false);
  const [laeuft, setLaeuft] = useState(false);
  const [fehler, setFehler] = useState<string | null>(null);

  async function weiter() {
    if (!an) return setFehler('Bitte setze zuerst das Häkchen.');
    setLaeuft(true);
    const f = await zustimmungSpeichern();
    setLaeuft(false);
    if (f) setFehler(f);
  }

  return (
    <SafeAreaView style={styles.seite}>
      <View style={styles.inhalt}>
        <View style={{ alignItems: 'center' }}><LogoZeichen groesse={54} /></View>
        <Text style={styles.titel}>Fast geschafft</Text>
        <Text style={styles.untertitel}>Bevor es losgeht, bestätige bitte noch unsere Nutzungsbedingungen und die Datenschutzerklärung.</Text>
        <ZustimmungsKaestchen an={an} setAn={(b) => { setAn(b); setFehler(null); }} />
        {fehler && <Text style={styles.fehler}>{fehler}</Text>}
        <Pressable style={[styles.knopf, !an && { opacity: 0.6 }]} onPress={weiter} disabled={laeuft}>
          {laeuft ? <ActivityIndicator color={farben.weiss} /> : <Text style={styles.knopfText}>Weiter</Text>}
        </Pressable>
        <Pressable onPress={() => abmelden()} style={{ alignItems: 'center', padding: 8 }}>
          <Text style={styles.abmelden}>Abbrechen und abmelden</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  zeile: { flexDirection: 'row', gap: 12, alignItems: 'flex-start', paddingVertical: 4 },
  kaestchen: {
    width: 24, height: 24, borderRadius: 6, borderWidth: 1.5, borderColor: farben.bordeaux, marginTop: 1,
    alignItems: 'center', justifyContent: 'center', backgroundColor: farben.weiss,
  },
  kaestchenAn: { backgroundColor: farben.bordeaux },
  haken: { color: farben.weiss, fontSize: 15, fontWeight: '700', lineHeight: 18 },
  text: { flex: 1, fontSize: 13, lineHeight: 19, color: farben.text, fontFamily: schrift.text },
  link: { color: farben.bordeaux, fontFamily: schrift.textMittel },
  modalKopf: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: farben.linie },
  modalTitel: { fontFamily: schrift.titel, fontSize: 22, color: farben.text },
  seite: { flex: 1, backgroundColor: farben.weiss },
  inhalt: { flex: 1, justifyContent: 'center', padding: 24, gap: 14 },
  titel: { fontFamily: schrift.titel, fontSize: 28, color: farben.bordeaux, textAlign: 'center' },
  untertitel: { fontFamily: schrift.text, fontSize: 15, lineHeight: 21, color: farben.grau, textAlign: 'center' },
  fehler: { color: farben.warnung, fontSize: 14, fontFamily: schrift.text, textAlign: 'center' },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontFamily: schrift.textMittel },
  abmelden: { color: farben.grau, fontSize: 14, fontFamily: schrift.text, textDecorationLine: 'underline' },
});
