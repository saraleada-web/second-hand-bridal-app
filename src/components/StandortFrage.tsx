// Pop-up ganz am Anfang: Standort freigeben oder Stadt wählen (Saras Wunsch: nicht als Kasten auf Entdecken).
// Wird nur einmal gezeigt; ändern kann man es jederzeit über die km-Bubble.
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { ORTE } from '../orte';
import { standortHolen } from '../standort';
import { farben, schrift } from '../theme';
import { Glas } from './Glas';
import { PinIcon } from './Icons';
import { OrtAuswahl } from './OrtAuswahl';

export function StandortFrage({ sichtbar, fertig }: { sichtbar: boolean; fertig: () => void }) {
  const { setStandort } = useAppZustand();
  const [laedt, setLaedt] = useState(false);
  const [stadtWaehlen, setStadtWaehlen] = useState(false);
  const [abgelehnt, setAbgelehnt] = useState(false);

  async function freigeben() {
    setLaedt(true);
    const s = await standortHolen(true);
    setLaedt(false);
    if (s.status === 'erlaubt') {
      setStandort(s);
      fertig();
    } else {
      // Nicht erlaubt: dann eben die Stadt wählen
      setAbgelehnt(true);
      setStadtWaehlen(true);
    }
  }

  return (
    <Modal visible={sichtbar} transparent animationType="fade" onRequestClose={fertig}>
      <KeyboardAvoidingView style={styles.hintergrund} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <View style={styles.karte}>
          <ScrollView contentContainerStyle={{ gap: 12 }} keyboardShouldPersistTaps="handled">
            <View style={{ alignItems: 'center' }}>
              <Glas style={styles.pin} farbe="rgba(249,233,239,0.8)">
                <PinIcon farbe={farben.bordeaux} groesse={28} />
              </Glas>
            </View>
            <Text style={styles.titel}>Wo suchst du dein Traumkleid?</Text>
            <Text style={styles.text}>
              {abgelehnt
                ? 'Kein Problem. Wähle einfach die Stadt, in deren Nähe du suchst.'
                : 'Damit wir dir Brautkleider und Accessoires in deiner Nähe zeigen können, zum Anprobieren und Abholen. Dein genauer Standort bleibt auf deinem Handy, andere sehen nur die Entfernung.'}
            </Text>

            {stadtWaehlen ? (
              <OrtAuswahl
                orte={ORTE['Österreich']}
                wert={null}
                aendern={(o) => {
                  if (!o) return;
                  setStandort({ status: 'erlaubt', breite: o.breite, laenge: o.laenge, ort: o.name, manuell: true });
                  fertig();
                }}
              />
            ) : (
              <>
                <Pressable style={styles.knopf} onPress={freigeben} disabled={laedt}>
                  {laedt ? <ActivityIndicator color={farben.weiss} /> : <Text style={styles.knopfText}>Standort freigeben</Text>}
                </Pressable>
                <Pressable style={[styles.knopf, styles.knopfHell]} onPress={() => setStadtWaehlen(true)}>
                  <Text style={[styles.knopfText, { color: farben.bordeaux }]}>Stadt selbst wählen</Text>
                </Pressable>
              </>
            )}
            <Pressable onPress={fertig} style={{ alignItems: 'center', padding: 6 }}>
              <Text style={styles.spaeter}>Später</Text>
            </Pressable>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  hintergrund: { flex: 1, backgroundColor: 'rgba(30,20,24,0.45)', justifyContent: 'center', padding: 22 },
  karte: { backgroundColor: farben.weiss, borderRadius: 26, padding: 22, maxHeight: '85%' },
  pin: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' },
  titel: { fontFamily: schrift.titel, fontSize: 26, lineHeight: 31, color: farben.bordeaux, textAlign: 'center' },
  text: { fontFamily: schrift.text, fontSize: 15, lineHeight: 21, color: farben.text, textAlign: 'center' },
  knopf: { height: 52, borderRadius: 26, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfHell: { backgroundColor: farben.weiss, borderWidth: 1, borderColor: farben.bordeaux },
  knopfText: { color: farben.weiss, fontSize: 16, fontFamily: schrift.textMittel },
  spaeter: { fontFamily: schrift.text, fontSize: 14, color: farben.grau },
});

/**
 * Zeigt die Standort-Frage einmal, sobald nichts anderes mehr offen ist (Begrüßung, Anleitung).
 * Nicht, wenn der Standort schon bekannt ist oder die Frage schon einmal kam.
 */
export function StandortStart({ bereit }: { bereit: boolean }) {
  const { standort } = useAppZustand();
  const [zeigen, setZeigen] = useState(false);
  const [gefragt, setGefragt] = useState<boolean | null>(null);

  useEffect(() => {
    AsyncStorage.getItem('standort-gefragt').then((w) => setGefragt(w === 'ja'));
  }, []);

  useEffect(() => {
    if (!bereit || gefragt !== false || standort.status !== 'unbekannt') return;
    // kurz warten, damit sich kein anderes Fenster dazwischenschiebt
    const t = setTimeout(() => setZeigen(true), 900);
    return () => clearTimeout(t);
  }, [bereit, gefragt, standort.status]);

  return (
    <StandortFrage
      sichtbar={zeigen}
      fertig={() => {
        setZeigen(false);
        setGefragt(true);
        AsyncStorage.setItem('standort-gefragt', 'ja');
      }}
    />
  );
}
