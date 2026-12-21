// Chat: Mitteilungen (wer hat meine Artikel gemerkt) und Gespräche mit Preisvorschlägen.
import { useFocusEffect, router } from 'expo-router';
import { useCallback, useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppZustand } from '../../appZustand';
import { ChatIcon } from '../../components/Icons';
import { preisText } from '../../daten';
import { farben, PLATZ_FUER_LEISTE, schrift } from '../../theme';

function vorWann(zeit: number) {
  const min = Math.round((Date.now() - zeit) / 60000);
  if (min < 1) return 'gerade eben';
  if (min < 60) return `vor ${min} Min.`;
  return `vor ${Math.round(min / 60)} Std.`;
}

export default function Chat() {
  const { mitteilungen, mitteilungenGelesen, gespraeche, alleArtikel, gespraecheNeuLaden } = useAppZustand();

  // Beim Öffnen des Reiters die Chats neu laden
  const ladenRef = useRef(gespraecheNeuLaden);
  ladenRef.current = gespraecheNeuLaden;
  useFocusEffect(useCallback(() => { ladenRef.current(); }, []));

  // Beim Verlassen des Reiters gelten die Mitteilungen als gelesen
  const gelesenRef = useRef(mitteilungenGelesen);
  gelesenRef.current = mitteilungenGelesen;
  useFocusEffect(useCallback(() => () => gelesenRef.current(), []));

  const leer = mitteilungen.length === 0 && gespraeche.length === 0;

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <ScrollView contentContainerStyle={styles.inhalt}>

        {mitteilungen.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={styles.abschnitt}>Mitteilungen</Text>
            {mitteilungen.map((m) => (
              <Pressable key={m.id} style={styles.karte} onPress={() => router.push(`/artikel/${m.artikelId}`)}>
                {!m.gelesen && <View style={styles.punkt} />}
                <Text style={[styles.text, { flex: 1 }]}>{m.text}</Text>
                <Text style={styles.grau}>{vorWann(m.zeit)}</Text>
              </Pressable>
            ))}
          </View>
        )}

        {gespraeche.length > 0 && (
          <View style={{ gap: 8 }}>
            <Text style={styles.abschnitt}>Nachrichten</Text>
            {gespraeche.map((g) => {
              const artikel = alleArtikel.find((a) => a.id === g.artikelId);
              const letzte = g.nachrichten[g.nachrichten.length - 1];
              const vorschau = !letzte
                ? 'Noch keine Nachricht'
                : letzte.angebot
                ? `Preisvorschlag ${preisText(letzte.angebot.betrag)} · ${
                    { offen: 'offen', angenommen: 'angenommen', abgelehnt: 'abgelehnt' }[letzte.angebot.status]
                  }`
                : letzte.reservierung
                ? `Reservierungsanfrage · ${{ offen: 'offen', angenommen: 'reserviert', abgelehnt: 'abgelehnt' }[letzte.reservierung.status]}`
                : letzte.text;
              return (
                <Pressable key={g.id} style={styles.karte} onPress={() => router.push(`/chat/${g.id}`)}>
                  <View style={styles.avatar}>
                    <Text style={{ color: farben.weiss, fontWeight: '600' }}>{g.mit.slice(0, 2).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.fett}>{g.mit}</Text>
                    <Text style={styles.grau} numberOfLines={1}>{artikel?.titel}</Text>
                    <Text style={styles.text} numberOfLines={1}>{vorschau}</Text>
                  </View>
                </Pressable>
              );
            })}
          </View>
        )}

        {leer && (
          <View style={styles.leer}>
            <View style={styles.kreis}>
              <ChatIcon farbe={farben.gold} groesse={36} />
            </View>
            <Text style={styles.leerTitel}>Noch keine Nachrichten</Text>
            <Text style={styles.leerText}>
              Schlag bei einem Artikel einen Preis vor oder schreib der Verkäuferin. Hier siehst du auch, wer deine Artikel gemerkt hat.
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: 20, gap: 18, paddingBottom: PLATZ_FUER_LEISTE, flexGrow: 1 },
  titel: { fontFamily: schrift.titel, fontSize: 32, color: farben.bordeaux },
  abschnitt: { fontSize: 13, color: farben.grau, fontFamily: schrift.textMittel, textTransform: 'uppercase', letterSpacing: 0.5 },
  karte: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14,
    backgroundColor: farben.weiss, borderRadius: 16, borderWidth: 1, borderColor: farben.linie,
  },
  punkt: { width: 8, height: 8, borderRadius: 4, backgroundColor: farben.bordeaux },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: farben.salbei, alignItems: 'center', justifyContent: 'center' },
  text: { fontSize: 14, color: farben.text },
  grau: { fontSize: 12, color: farben.grau },
  fett: { fontSize: 15, fontWeight: '600', color: farben.text },
  leer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingTop: 80 },
  kreis: { width: 80, height: 80, borderRadius: 40, borderWidth: 1.5, borderColor: farben.gold, alignItems: 'center', justifyContent: 'center' },
  leerTitel: { fontFamily: schrift.titel, fontSize: 24, color: farben.text },
  leerText: { fontSize: 14, lineHeight: 20, color: farben.grau, textAlign: 'center', maxWidth: 290 },
});
