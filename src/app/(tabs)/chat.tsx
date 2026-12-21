// Chat: Mitteilungen (wer hat meine Artikel gemerkt) und Gespräche mit Preisvorschlägen.
import { useFocusEffect, router } from 'expo-router';
import { useCallback, useRef, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppZustand } from '../../appZustand';
import { Glas } from '../../components/Glas';
import { ChatIcon } from '../../components/Icons';
import { preisText } from '../../daten';
import { farben, PLATZ_FUER_LEISTE, schrift } from '../../theme';

function vorWann(zeit: number) {
  const min = Math.round((Date.now() - zeit) / 60000);
  if (min < 1) return 'gerade eben';
  if (min < 60) return `vor ${min} Min.`;
  if (min < 60 * 24) return `vor ${Math.round(min / 60)} Std.`;
  const tage = Math.round(min / 60 / 24);
  return tage === 1 ? 'gestern' : `vor ${tage} Tagen`;
}

export default function Chat() {
  const {
    mitteilungen, mitteilungenGelesen, gespraeche, alleArtikel, gespraecheNeuLaden, anzeigenNeuLaden,
    chatUngelesen, ungelesenNachrichten, ungelesenBenachrichtigungen,
  } = useAppZustand();
  const [sparte, setSparte] = useState<'nachrichten' | 'benachrichtigungen'>('nachrichten');

  // Beim Öffnen des Reiters neu laden (Chats und neue Herzen)
  const ladenRef = useRef(() => {
    gespraecheNeuLaden();
    anzeigenNeuLaden();
  });
  ladenRef.current = () => {
    gespraecheNeuLaden();
    anzeigenNeuLaden();
  };
  // Benachrichtigungen gelten als gelesen, sobald man die Sparte wieder verlässt
  const gelesenRef = useRef(mitteilungenGelesen);
  gelesenRef.current = mitteilungenGelesen;
  const sparteRef = useRef(sparte);
  sparteRef.current = sparte;
  useFocusEffect(
    useCallback(() => {
      ladenRef.current();
      return () => {
        if (sparteRef.current === 'benachrichtigungen') gelesenRef.current();
      };
    }, []),
  );
  const wechseln = (neu: typeof sparte) => {
    if (sparte === 'benachrichtigungen' && neu !== sparte) mitteilungenGelesen();
    setSparte(neu);
  };

  const sparteKnopf = (wert: typeof sparte, text: string, anzahl: number) => {
    const aktiv = sparte === wert;
    return (
      <Pressable style={{ flex: 1 }} onPress={() => wechseln(wert)} accessibilityRole="tab" accessibilityState={{ selected: aktiv }}>
        <Glas style={styles.sparte} farbe={aktiv ? 'rgba(185,76,114,0.85)' : undefined} interaktiv>
          <Text style={[styles.sparteText, aktiv && styles.sparteTextAktiv]}>{text}</Text>
          {anzahl > 0 && (
            <View style={[styles.zahl, aktiv && styles.zahlAktiv]}>
              <Text style={[styles.zahlText, aktiv && { color: farben.bordeaux }]}>{anzahl}</Text>
            </View>
          )}
        </Glas>
      </Pressable>
    );
  };

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <View style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.inhalt}>
        {sparte === 'nachrichten' ? (
          gespraeche.length > 0 ? (
            gespraeche.map((g) => {
              const artikel = alleArtikel.find((a) => a.id === g.artikelId);
              const letzte = g.nachrichten[g.nachrichten.length - 1];
              const neu = chatUngelesen(g);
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
                <Pressable key={g.id} style={[styles.karte, neu && styles.karteNeu]} onPress={() => router.push(`/chat/${g.id}`)}>
                  <View style={styles.avatar}>
                    <Text style={{ color: farben.weiss, fontWeight: '600' }}>{g.mit.slice(0, 2).toUpperCase()}</Text>
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                      <Text style={[styles.name, neu && styles.fett]} numberOfLines={1}>{g.mit}</Text>
                      {letzte && <Text style={[styles.grau, { marginLeft: 'auto' }, neu && { color: farben.bordeaux }]}>{vorWann(letzte.zeit)}</Text>}
                    </View>
                    <Text style={styles.grau} numberOfLines={1}>{artikel?.titel}</Text>
                    <Text style={[styles.text, neu && styles.fett]} numberOfLines={1}>{vorschau}</Text>
                  </View>
                  {neu && <View style={styles.punkt} />}
                </Pressable>
              );
            })
          ) : (
            <Leer
              titel="Noch keine Nachrichten"
              text="Schreib einer Verkäuferin, schlag einen Preis vor oder frag eine Reservierung an. Eure Unterhaltung findest du dann hier."
            />
          )
        ) : mitteilungen.length > 0 ? (
          mitteilungen.map((m) => (
            <Pressable key={m.id} style={[styles.karte, !m.gelesen && styles.karteNeu]} onPress={() => router.push(`/artikel/${m.artikelId}`)}>
              <View style={[styles.herz, !m.gelesen && { backgroundColor: farben.weiss }]}>
                <Text style={{ color: farben.bordeaux, fontSize: 18 }}>♡</Text>
              </View>
              <Text style={[styles.text, { flex: 1 }, !m.gelesen && styles.fett]}>{m.text}</Text>
              <Text style={[styles.grau, !m.gelesen && { color: farben.bordeaux }]}>{vorWann(m.zeit)}</Text>
            </Pressable>
          ))
        ) : (
          <Leer titel="Noch keine Benachrichtigungen" text="Hier siehst du, wenn jemand deine Artikel favorisiert." />
        )}
      </ScrollView>

      {/* Zwei Sparten zum Wechseln, schweben als Glas über der Liste */}
      <View style={styles.sparten} pointerEvents="box-none">
        {sparteKnopf('nachrichten', 'Nachrichten', ungelesenNachrichten)}
        {sparteKnopf('benachrichtigungen', 'Benachrichtigungen', ungelesenBenachrichtigungen)}
      </View>
      </View>
    </SafeAreaView>
  );
}

function Leer({ titel, text }: { titel: string; text: string }) {
  return (
    <View style={styles.leer}>
      <View style={styles.kreis}>
        <ChatIcon farbe={farben.gold} groesse={36} />
      </View>
      <Text style={styles.leerTitel}>{titel}</Text>
      <Text style={styles.leerText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { paddingHorizontal: 20, paddingTop: 66, gap: 10, paddingBottom: PLATZ_FUER_LEISTE, flexGrow: 1 },
  // Sparten: zwei weiche Kapseln mit goldenem Rand statt Unterstrich
  sparten: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingTop: 10 },
  sparte: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, height: 44, borderRadius: 22 },
  sparteText: { fontFamily: schrift.textMittel, fontSize: 14, color: farben.grau },
  sparteTextAktiv: { color: farben.weiss },
  zahl: { minWidth: 20, height: 20, borderRadius: 10, paddingHorizontal: 5, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  zahlAktiv: { backgroundColor: farben.weiss },
  zahlText: { color: farben.weiss, fontSize: 11, fontFamily: schrift.textMittel },
  karteNeu: { backgroundColor: farben.bordeauxHell, borderColor: '#EFC9D6' },
  herz: { width: 40, height: 40, borderRadius: 20, backgroundColor: farben.bordeauxHell, alignItems: 'center', justifyContent: 'center' },
  name: { fontSize: 15, color: farben.text, flexShrink: 1 },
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
  fett: { fontWeight: '700', color: farben.text },
  leer: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12, paddingTop: 80 },
  kreis: { width: 80, height: 80, borderRadius: 40, borderWidth: 1.5, borderColor: farben.gold, alignItems: 'center', justifyContent: 'center' },
  leerTitel: { fontFamily: schrift.titel, fontSize: 24, color: farben.text },
  leerText: { fontSize: 14, lineHeight: 20, color: farben.grau, textAlign: 'center', maxWidth: 290 },
});
