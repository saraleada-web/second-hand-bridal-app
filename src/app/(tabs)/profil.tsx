// Profil: eigene Anzeigen, Mappen (Favoriten, Engere Auswahl, gemeinsame Mappen) und virtuelle Anprobe.
import { useState } from 'react';
import { router } from 'expo-router';
import { Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppZustand } from '../../appZustand';
import { ArtikelKarte } from '../../components/ArtikelKarte';
import { ArtikelMini } from '../../components/ArtikelMini';
import { farben, schrift, PLATZ_FUER_LEISTE } from '../../theme';

export default function Profil() {
  const { alleArtikel, favoriten, mappen } = useAppZustand();
  const [tab, setTab] = useState<'anzeigen' | 'mappen'>('anzeigen');

  const eigene = alleArtikel.filter((a) => a.verkaeuferin === 'Ich');
  const liste = eigene;

  // Alle Mappen als Kacheln, zuerst die automatische Favoriten-Mappe
  const kacheln = [
    { id: 'favoriten', name: 'Alle Favoriten', ids: favoriten, gemeinsam: false, mitglieder: 1 },
    ...mappen.map((m) => ({ id: m.id, name: m.name, ids: m.eintraege.map((e) => e.artikelId), gemeinsam: m.art === 'gemeinsam', mitglieder: m.mitglieder.length })),
  ];
  const kachelReihen: (typeof kacheln)[] = [];
  for (let i = 0; i < kacheln.length; i += 2) kachelReihen.push(kacheln.slice(i, i + 2));

  const appTeilen = () =>
    Share.share({ message: 'Ich suche mein Brautkleid auf Happily Reloved. Lade dir die App herunter und such mit mir: https://happilyreloved.app' });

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
            <Text style={styles.grau}>München</Text>
          </View>
        </View>

        <Pressable style={styles.anprobe} onPress={() => router.push('/anprobe')}>
          <Text style={{ fontSize: 26 }}>✨</Text>
          <View style={{ flex: 1 }}>
            <Text style={styles.anprobeTitel}>Virtuelle Anprobe</Text>
            <Text style={styles.grau}>Probiere Kleider und Accessoires auf einem Foto von dir an.</Text>
          </View>
          <Text style={styles.pfeil}>›</Text>
        </Pressable>

        <View style={styles.tabs}>
          {(['anzeigen', 'mappen'] as const).map((t) => (
            <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabAktiv]}>
              <Text style={[styles.tabText, tab === t && { color: farben.bordeaux }]}>
                {t === 'anzeigen' ? `Meine Anzeigen (${eigene.length})` : `Meine Mappen (${kacheln.length})`}
              </Text>
            </Pressable>
          ))}
        </View>

        {tab === 'mappen' ? (
          <>
            <View style={styles.tipp}>
              <Text style={styles.tippTitel}>Tipp für dich als Braut 💍</Text>
              <Text style={styles.text}>
                Teile die Brautkleider aus deiner engeren Auswahl mit deinen Brautjungfern, deiner Familie und deinen Freunden und lass sie abstimmen!
              </Text>
            </View>
            {kachelReihen.map((r, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 12 }}>
                {r.map((k) => (
                  <Pressable key={k.id} style={{ flex: 1, gap: 6 }} onPress={() => router.push(`/mappe/${k.id}`)}>
                    <View style={styles.collage}>
                      {[0, 1, 2, 3].map((n) => (
                        <ArtikelMini key={n} artikel={alleArtikel.find((a) => a.id === k.ids[n])} groesse={74} rund={8} />
                      ))}
                    </View>
                    <Text style={styles.mappeName} numberOfLines={1}>{k.name}</Text>
                    <Text style={styles.grau}>
                      {k.ids.length} Artikel{k.gemeinsam ? ` · gemeinsam (${k.mitglieder})` : ''}
                    </Text>
                  </Pressable>
                ))}
                {r.length === 1 && <View style={{ flex: 1 }} />}
              </View>
            ))}
            <Text style={styles.grau}>Neue Mappen legst du direkt beim Artikel an: „Zu Mappe hinzufügen“.</Text>
            <Pressable style={styles.einladen} onPress={appTeilen}>
              <Text style={styles.einladenText}>Freundinnen zur App einladen</Text>
            </Pressable>
          </>
        ) : liste.length === 0 ? (
          <Text style={styles.leer}>Du hast noch nichts eingestellt. Tippe unten auf „Verkaufen“.</Text>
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
  anprobe: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16,
    backgroundColor: farben.bordeauxHell,
  },
  anprobeTitel: { fontSize: 16, fontWeight: '600', color: farben.bordeaux },
  pfeil: { fontSize: 26, color: farben.bordeaux },
  tipp: { backgroundColor: farben.goldHell, borderRadius: 16, padding: 14, gap: 4 },
  tippTitel: { fontSize: 15, fontWeight: '600', color: farben.text },
  collage: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, padding: 4, borderRadius: 14, backgroundColor: farben.weiss, borderWidth: 1, borderColor: farben.linie, justifyContent: 'center' },
  mappeName: { fontSize: 15, fontWeight: '600', color: farben.text },
  einladen: { height: 48, borderRadius: 14, borderWidth: 1.5, borderColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  einladenText: { color: farben.bordeaux, fontSize: 15, fontWeight: '600' },
  zeile: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, borderTopWidth: 1, borderTopColor: farben.flaeche },
  text: { fontSize: 14, color: farben.text },
});
