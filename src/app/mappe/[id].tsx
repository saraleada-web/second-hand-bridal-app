// Eine Mappe öffnen: Kleider darin, Abstimmung, Teilen und (bei gemeinsamen Mappen) Freundinnen einladen.
// "favoriten" ist die automatische Mappe mit allen geherzten Artikeln.
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { ICH, useAppZustand } from '../../appZustand';
import { ArtikelMini } from '../../components/ArtikelMini';
import { preisText } from '../../daten';
import { farben, schrift } from '../../theme';

// Platzhalter-Adresse: Die Abstimm-Seite im Internet (ohne App) kommt mit dem Server.
const LINK_BASIS = 'https://happilyreloved.app/abstimmen/';
const APP_LINK = 'https://happilyreloved.app';

export default function MappeSeite() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { alleArtikel, favoriten, favoritUmschalten, mappen, inEngereVerschieben, mappenEintragUmschalten, stimmeUmschalten, mappeGeteilt, freundinEingeladen, mappeLoeschen } = useAppZustand();

  const istFavoriten = id === 'favoriten';
  const mappe = mappen.find((m) => m.id === id);
  if (!istFavoriten && !mappe) {
    return <View style={styles.seite}><Text style={[styles.grau, { padding: 24 }]}>Diese Mappe gibt es nicht mehr.</Text></View>;
  }

  const name = istFavoriten ? 'Alle Favoriten' : mappe!.name;
  const eintraege = istFavoriten ? favoriten.map((artikelId) => ({ artikelId, von: ICH })) : mappe!.eintraege;
  // Abstimmen gibt es nur in der engeren Auswahl
  const abstimmung = mappe?.art === 'engere';
  const stimmen = (artikelId: string) => mappe?.stimmen[artikelId] ?? [];
  // Meiste Stimmen zuerst
  const liste = [...eintraege].sort((a, b) => stimmen(b.artikelId).length - stimmen(a.artikelId).length);
  const hoechste = Math.max(0, ...liste.map((e) => stimmen(e.artikelId).length));

  const teilen = async () => {
    if (!mappe) return;
    await Share.share({
      message: `Hilf mir, mein Brautkleid auszusuchen! 💍 Stimm hier ab, welches dir am besten gefällt (ganz ohne App): ${LINK_BASIS}${mappe.id}`,
    });
    mappeGeteilt(mappe.id);
  };

  const einladen = async () => {
    if (!mappe) return;
    await Share.share({
      message: `Ich suche mein Brautkleid auf Happily Reloved und möchte, dass du mitsuchst! Lade dir die App herunter und leg deine Lieblingskleider in unsere gemeinsame Mappe „${mappe.name}“: ${APP_LINK}`,
    });
    freundinEingeladen(mappe.id);
  };

  // Menü hinter den drei Pünktchen
  const menue = (artikelId: string, titel: string) => {
    const knoepfe: { text: string; style?: 'cancel' | 'destructive'; onPress?: () => void }[] = [];
    if (mappe?.art !== 'engere') {
      knoepfe.push({ text: 'In engere Auswahl verschieben', onPress: () => inEngereVerschieben(id, artikelId) });
    }
    knoepfe.push({ text: 'Artikel ansehen', onPress: () => router.push(`/artikel/${artikelId}`) });
    knoepfe.push({
      text: istFavoriten ? 'Herz entfernen' : 'Aus dieser Mappe entfernen',
      style: 'destructive',
      onPress: () => (istFavoriten ? favoritUmschalten(artikelId) : mappenEintragUmschalten(id, artikelId)),
    });
    knoepfe.push({ text: 'Abbrechen', style: 'cancel' });
    Alert.alert(titel, undefined, knoepfe);
  };

  const loeschen = () =>
    Alert.alert('Mappe löschen?', `„${name}“ wird gelöscht. Die Artikel selbst bleiben in der App.`, [
      { text: 'Abbrechen', style: 'cancel' },
      { text: 'Löschen', style: 'destructive', onPress: () => { mappeLoeschen(mappe!.id); router.back(); } },
    ]);

  return (
    <View style={styles.seite}>
      <Stack.Screen options={{ title: name }} />
      <ScrollView contentContainerStyle={styles.inhalt}>
        {mappe?.art === 'gemeinsam' && (
          <View style={styles.box}>
            <Text style={styles.boxTitel}>Gemeinsame Mappe</Text>
            <Text style={styles.text}>Alle hier können Kleider hineinlegen und abstimmen. So sammelt ihr eure Ideen in einem Pool.</Text>
            <View style={styles.mitglieder}>
              {mappe.mitglieder.map((m) => (
                <View key={m} style={styles.mitglied}>
                  <Text style={styles.mitgliedText}>{m === ICH ? 'Du' : m}</Text>
                </View>
              ))}
            </View>
            <Pressable style={styles.knopf} onPress={einladen}>
              <Text style={styles.knopfText}>Freundinnen einladen</Text>
            </Pressable>
          </View>
        )}

        {mappe && abstimmung && (
          <View style={styles.box}>
            <Text style={styles.boxTitel}>Lass sie abstimmen! 💍</Text>
            <Text style={styles.text}>
              Teile die Kleider aus deiner engeren Auswahl mit deinen Brautjungfern, deiner Familie und deinen Freunden. Sie können über den Link abstimmen, auch ohne die App.
            </Text>
            <Pressable style={[styles.knopf, eintraege.length === 0 && { opacity: 0.4 }]} onPress={teilen} disabled={eintraege.length === 0}>
              <Text style={styles.knopfText}>Teilen und abstimmen lassen</Text>
            </Pressable>
          </View>
        )}

        {liste.length === 0 ? (
          <Text style={styles.leer}>
            {istFavoriten
              ? 'Tippe auf das Herz bei einem Artikel, dann landet er hier.'
              : 'Noch leer. Öffne einen Artikel und tippe auf „Zu Mappe hinzufügen“.'}
          </Text>
        ) : (
          liste.map(({ artikelId, von }) => {
            const a = alleArtikel.find((x) => x.id === artikelId);
            if (!a) return null;
            const s = stimmen(artikelId);
            const meine = s.includes(ICH);
            const favorit = abstimmung && hoechste > 0 && s.length === hoechste;
            return (
              <View key={artikelId} style={styles.zeile}>
                <Pressable onPress={() => router.push(`/artikel/${a.id}`)}>
                  <ArtikelMini artikel={a} groesse={84} rund={12} />
                </Pressable>
                <View style={{ flex: 1, gap: 3 }}>
                  {favorit && <Text style={styles.krone}>👑 Favorit der Runde</Text>}
                  <Text style={styles.titel} numberOfLines={1}>{a.titel}</Text>
                  <Text style={styles.grau} numberOfLines={1}>{a.marke} · {preisText(a.preis)}</Text>
                  {von !== ICH && <Text style={styles.grau}>hinzugefügt von {von}</Text>}
                  {abstimmung && (
                    <Text style={styles.grau} numberOfLines={2}>
                      {s.length === 0 ? 'Noch keine Stimmen' : `♥ ${s.length} ${s.length === 1 ? 'Stimme' : 'Stimmen'}: ${s.map((w) => (w === ICH ? 'du' : w)).join(', ')}`}
                    </Text>
                  )}
                </View>
                <View style={{ gap: 8, alignItems: 'center' }}>
                  <Pressable onPress={() => menue(artikelId, a.titel)} hitSlop={10} style={styles.punkte} accessibilityLabel="Mehr">
                    <Text style={styles.punkteText}>•••</Text>
                  </Pressable>
                  {abstimmung && mappe && (
                    <Pressable onPress={() => stimmeUmschalten(mappe.id, artikelId)} style={[styles.stimme, meine && styles.stimmeAktiv]}>
                      <Text style={[styles.stimmeText, meine && { color: farben.weiss }]}>{meine ? '♥' : '♡'}</Text>
                    </Pressable>
                  )}
                </View>
              </View>
            );
          })
        )}

        {mappe && mappe.art !== 'engere' && (
          <Pressable onPress={loeschen} style={{ alignItems: 'center', padding: 8 }}>
            <Text style={styles.entfernen}>Mappe löschen</Text>
          </Pressable>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: 20, gap: 14, paddingBottom: 48 },
  box: { backgroundColor: farben.bordeauxHell, borderRadius: 18, padding: 16, gap: 10 },
  boxTitel: { fontFamily: schrift.titel, fontSize: 21, color: farben.bordeaux },
  text: { fontSize: 14, lineHeight: 20, color: farben.text },
  mitglieder: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  mitglied: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 999, backgroundColor: farben.weiss },
  mitgliedText: { fontSize: 13, color: farben.text, fontWeight: '500' },
  knopf: { height: 46, borderRadius: 12, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 15, fontWeight: '600' },
  leer: { color: farben.grau, fontSize: 14, textAlign: 'center', marginVertical: 16 },
  zeile: {
    flexDirection: 'row', gap: 12, alignItems: 'center', padding: 10,
    backgroundColor: farben.weiss, borderRadius: 16, borderWidth: 1, borderColor: farben.linie,
  },
  krone: { fontSize: 11, fontWeight: '600', color: farben.gold },
  titel: { fontSize: 15, fontWeight: '600', color: farben.text },
  grau: { fontSize: 12, color: farben.grau },
  stimme: { width: 40, height: 40, borderRadius: 20, borderWidth: 1.5, borderColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  stimmeAktiv: { backgroundColor: farben.bordeaux },
  stimmeText: { fontSize: 18, color: farben.bordeaux },
  punkte: { paddingHorizontal: 6, paddingVertical: 4 },
  punkteText: { fontSize: 14, color: farben.grau, letterSpacing: 1 },
  entfernen: { fontSize: 12, color: farben.grau, textDecorationLine: 'underline' },
});
