// Profil: eigene Anzeigen, Favoriten und Einstellungen.
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppZustand } from '../../appZustand';
import { ArtikelKarte } from '../../components/ArtikelKarte';
import { MitgliedschaftBox } from '../../components/MitgliedschaftBox';
import { farben, schrift, PLATZ_FUER_LEISTE } from '../../theme';

export default function Profil() {
  const { alleArtikel, favoriten } = useAppZustand();
  const [tab, setTab] = useState<'anzeigen' | 'favoriten'>('anzeigen');

  const eigene = alleArtikel.filter((a) => a.verkaeuferin === 'Ich');
  const gemerkt = alleArtikel.filter((a) => favoriten.includes(a.id));
  const liste = tab === 'anzeigen' ? eigene : gemerkt;

  // Immer zwei Kacheln nebeneinander
  const reihen: (typeof liste)[] = [];
  for (let i = 0; i < liste.length; i += 2) reihen.push(liste.slice(i, i + 2));

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <ScrollView contentContainerStyle={styles.inhalt}>
        <View style={styles.kopf}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>Ich</Text>
          </View>
          <View style={{ gap: 4 }}>
            <Text style={styles.name}>Mein Profil</Text>
            <Text style={styles.grau}>München · Anmeldung kommt in Schritt 3</Text>
          </View>
        </View>

        <MitgliedschaftBox />

        <View style={styles.tabs}>
          {(['anzeigen', 'favoriten'] as const).map((t) => (
            <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabAktiv]}>
              <Text style={[styles.tabText, tab === t && { color: farben.bordeaux }]}>
                {t === 'anzeigen' ? `Meine Anzeigen (${eigene.length})` : `Favoriten (${gemerkt.length})`}
              </Text>
            </Pressable>
          ))}
        </View>

        {liste.length === 0 ? (
          <Text style={styles.leer}>
            {tab === 'anzeigen' ? 'Du hast noch nichts eingestellt. Tippe unten auf „Verkaufen“.' : 'Tippe auf das Herz bei einem Artikel, um ihn zu merken.'}
          </Text>
        ) : (
          reihen.map((r, i) => (
            <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
              {r.map((a) => (
                <ArtikelKarte key={a.id} artikel={a} />
              ))}
              {r.length === 1 && <View style={{ flex: 1 }} />}
            </View>
          ))
        )}

      </ScrollView>
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: 20, gap: 20, paddingBottom: PLATZ_FUER_LEISTE },
  kopf: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: farben.salbei, alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: farben.weiss, fontSize: 22, fontWeight: '600' },
  name: { fontSize: 26, fontWeight: '600', color: farben.text, fontFamily: schrift.titel },
  grau: { fontSize: 13, color: farben.grau },
  tabs: { flexDirection: 'row', backgroundColor: farben.flaeche, borderRadius: 12, padding: 4, gap: 4 },
  tab: { flex: 1, minHeight: 44, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  tabAktiv: { backgroundColor: farben.weiss },
  tabText: { fontSize: 14, fontWeight: '600', color: farben.grau },
  leer: { color: farben.grau, fontSize: 14, textAlign: 'center', marginVertical: 16 },
  zeile: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, borderTopWidth: 1, borderTopColor: farben.flaeche },
  text: { fontSize: 14, color: farben.text },
});
