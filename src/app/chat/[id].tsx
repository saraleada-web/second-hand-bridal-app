// Ein Chat zu einem Artikel: Nachrichten und Preisvorschläge, die angenommen oder abgelehnt werden können.
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Nachricht, useAppZustand } from '../../appZustand';
import { preisText } from '../../daten';
import { MeldenFenster } from '../../components/MeldenFenster';
import { farben, schrift } from '../../theme';

const STATUS_TEXT = { offen: 'Wartet auf Antwort', angenommen: 'Angenommen ✓', abgelehnt: 'Abgelehnt' } as const;

export default function ChatVerlauf() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { gespraeche, alleArtikel, nachrichtSenden, angebotBeantworten, reservierungBeantworten, chatGelesen, personBlockieren } = useAppZustand();
  const [meldenOffen, setMeldenOffen] = useState(false);
  const [text, setText] = useState('');
  const g = gespraeche.find((x) => x.id === id);
  const artikel = alleArtikel.find((a) => a.id === g?.artikelId);
  // Offener Chat: alles gilt als gelesen, auch Nachrichten, die gerade hereinkommen
  const anzahl = g?.nachrichten.length ?? 0;
  useEffect(() => {
    if (id) chatGelesen(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, anzahl]);

  if (!g || !artikel) {
    return (
      <View style={styles.leer}>
        <Text style={styles.grau}>Dieser Chat existiert nicht mehr.</Text>
      </View>
    );
  }

  // Echte Chats: annehmen/ablehnen darf nur, wer die Anfrage bekommen hat. Beispiele: zum Testen immer.
  const darfAntworten = (n: Nachricht) => !g!.echt || n.von === 'sie';

  function angebotBlase(n: Nachricht) {
    const angebot = n.angebot!;
    return (
      <View key={n.id} style={[styles.angebot, n.von === 'ich' ? styles.rechts : styles.links]}>
        <Text style={styles.angebotTitel}>Preisvorschlag</Text>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <Text style={styles.angebotBetrag}>{preisText(angebot.betrag)}</Text>
          <Text style={styles.durch}>{preisText(artikel!.preis)}</Text>
        </View>
        <Text style={[styles.status, angebot.status === 'angenommen' && { color: farben.salbeiText }]}>
          {STATUS_TEXT[angebot.status]}
        </Text>
        {angebot.status === 'offen' && darfAntworten(n) && (
          <>
            {!g!.echt && <Text style={styles.demo}>Antwort von {g!.mit} (im Prototyp zum Testen):</Text>}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable style={[styles.knopfKlein, styles.knopfHell]} onPress={() => angebotBeantworten(g!.id, n.id, 'abgelehnt')}>
                <Text style={[styles.knopfKleinText, { color: farben.bordeaux }]}>Ablehnen</Text>
              </Pressable>
              <Pressable style={styles.knopfKlein} onPress={() => angebotBeantworten(g!.id, n.id, 'angenommen')}>
                <Text style={styles.knopfKleinText}>Annehmen</Text>
              </Pressable>
            </View>
          </>
        )}
        {angebot.status === 'angenommen' && (
          <Text style={styles.grau}>
            {n.von === 'ich' ? 'Dein Preisvorschlag wurde angenommen.' : 'Du hast den Preisvorschlag angenommen.'} Vereinbart am besten gleich einen Termin zur Anprobe.
          </Text>
        )}
      </View>
    );
  }

  function reservierungBlase(n: Nachricht) {
    const r = n.reservierung!;
    return (
      <View key={n.id} style={[styles.angebot, n.von === 'ich' ? styles.rechts : styles.links]}>
        <Text style={styles.angebotTitel}>Reservierungsanfrage</Text>
        <Text style={styles.text}>Könntest du mir den Artikel reservieren, bis wir uns zur Anprobe treffen?</Text>
        <Text style={[styles.status, r.status === 'angenommen' && { color: farben.salbeiText }]}>
          {r.status === 'offen' ? 'Wartet auf Antwort' : r.status === 'angenommen' ? 'Reserviert ✓' : 'Abgelehnt'}
        </Text>
        {r.status === 'offen' && darfAntworten(n) && (
          <>
            {!g!.echt && <Text style={styles.demo}>Antwort von {g!.mit} (im Prototyp zum Testen):</Text>}
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Pressable style={[styles.knopfKlein, styles.knopfHell]} onPress={() => reservierungBeantworten(g!.id, n.id, 'abgelehnt')}>
                <Text style={[styles.knopfKleinText, { color: farben.bordeaux }]}>Ablehnen</Text>
              </Pressable>
              <Pressable style={styles.knopfKlein} onPress={() => reservierungBeantworten(g!.id, n.id, 'angenommen')}>
                <Text style={styles.knopfKleinText}>Reservieren</Text>
              </Pressable>
            </View>
          </>
        )}
        {r.status === 'angenommen' && (
          <Text style={styles.grau}>
            {n.von === 'ich' ? 'Der Artikel ist jetzt für dich reserviert.' : `Du hast den Artikel für ${g!.mit} reserviert.`} Vereinbart am besten gleich einen Termin.
          </Text>
        )}
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.seite} edges={['bottom']}>
      <Stack.Screen
        options={{
          title: g.mit,
          // ••• oben rechts: Person melden oder blockieren
          headerRight: () => (
            <Pressable
              hitSlop={10}
              accessibilityLabel="Mehr"
              onPress={() =>
                Alert.alert(g.mit, undefined, [
                  { text: 'Melden', onPress: () => setMeldenOffen(true) },
                  ...(g.echt && g.andereId
                    ? [
                        {
                          text: 'Blockieren',
                          style: 'destructive' as const,
                          onPress: () =>
                            Alert.alert(`${g.mit} blockieren?`, 'Ihr könnt euch dann nicht mehr schreiben, und du siehst ihre Anzeigen nicht mehr.', [
                              { text: 'Abbrechen', style: 'cancel' },
                              {
                                text: 'Blockieren',
                                style: 'destructive',
                                onPress: async () => {
                                  const f = await personBlockieren(g.andereId!);
                                  if (f) Alert.alert('Das hat leider nicht geklappt', f);
                                  else router.back();
                                },
                              },
                            ]),
                        },
                      ]
                    : []),
                  { text: 'Abbrechen', style: 'cancel' },
                ])
              }
            >
              <Text style={{ fontSize: 22, color: farben.bordeaux, paddingHorizontal: 4 }}>•••</Text>
            </Pressable>
          ),
        }}
      />
      <MeldenFenster sichtbar={meldenOffen} schliessen={() => setMeldenOffen(false)} titel={`${g.mit} melden`} personId={g.andereId} />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
        <View style={styles.artikel}>
          <Text style={styles.fett} numberOfLines={1}>{artikel.titel}</Text>
          <Text style={styles.grau}>{artikel.marke} · {preisText(artikel.preis)}</Text>
        </View>
        <ScrollView contentContainerStyle={styles.verlauf}>
          {g.nachrichten.length === 0 && <Text style={[styles.grau, { textAlign: 'center' }]}>Schreib {g.mit} eine Nachricht.</Text>}
          {g.nachrichten.map((n) =>
            n.angebot ? (
              angebotBlase(n)
            ) : n.reservierung ? (
              reservierungBlase(n)
            ) : (
              <View key={n.id} style={[styles.blase, n.von === 'ich' ? styles.rechts : styles.links, n.von === 'ich' && styles.blaseIch]}>
                <Text style={[styles.text, n.von === 'ich' && { color: farben.weiss }]}>{n.text}</Text>
              </View>
            ),
          )}
        </ScrollView>
        <View style={styles.eingabeZeile}>
          <TextInput value={text} onChangeText={setText} placeholder="Nachricht" placeholderTextColor={farben.grau} style={styles.eingabe} />
          <Pressable
            style={[styles.senden, !text.trim() && { opacity: 0.4 }]}
            disabled={!text.trim()}
            onPress={() => {
              nachrichtSenden(g.id, text.trim());
              setText('');
            }}
          >
            <Text style={styles.knopfKleinText}>Senden</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  leer: { flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: farben.hintergrund },
  artikel: { padding: 14, paddingHorizontal: 20, backgroundColor: farben.weiss, borderBottomWidth: 1, borderBottomColor: farben.linie, gap: 2 },
  verlauf: { padding: 20, gap: 10 },
  links: { alignSelf: 'flex-start' },
  rechts: { alignSelf: 'flex-end' },
  blase: { maxWidth: '80%', paddingHorizontal: 14, paddingVertical: 10, borderRadius: 18, backgroundColor: farben.weiss },
  blaseIch: { backgroundColor: farben.bordeaux },
  angebot: {
    width: '80%', padding: 14, borderRadius: 18, gap: 6, backgroundColor: farben.weiss,
    borderWidth: 1.5, borderColor: farben.gold,
  },
  angebotTitel: { fontSize: 11, color: farben.gold, fontFamily: schrift.textMittel, textTransform: 'uppercase', letterSpacing: 0.5 },
  angebotBetrag: { fontFamily: schrift.titel, fontSize: 28, color: farben.bordeaux },
  durch: { fontSize: 14, color: farben.grau, textDecorationLine: 'line-through' },
  status: { fontSize: 13, color: farben.grau, fontFamily: schrift.textMittel },
  demo: { fontSize: 11, color: farben.grau, marginTop: 4 },
  knopfKlein: { flex: 1, height: 40, borderRadius: 12, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfHell: { backgroundColor: farben.weiss, borderWidth: 1.5, borderColor: farben.bordeaux },
  knopfKleinText: { color: farben.weiss, fontSize: 14, fontWeight: '600' },
  text: { fontSize: 15, color: farben.text },
  grau: { fontSize: 13, color: farben.grau },
  fett: { fontSize: 15, fontWeight: '600', color: farben.text },
  eingabeZeile: { flexDirection: 'row', gap: 8, padding: 12, backgroundColor: farben.weiss, borderTopWidth: 1, borderTopColor: farben.linie },
  eingabe: { flex: 1, height: 44, borderRadius: 22, paddingHorizontal: 16, backgroundColor: farben.flaeche, color: farben.text },
  senden: { paddingHorizontal: 18, borderRadius: 22, backgroundColor: farben.bordeaux, justifyContent: 'center' },
});
