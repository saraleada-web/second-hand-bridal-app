// Profil: eigene Anzeigen, Mappen (Favoriten, Engere Auswahl, gemeinsame Mappen) und virtuelle Anprobe.
import { useState } from 'react';
import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppZustand } from '../../appZustand';
import { Anleitung } from '../../components/Anleitung';
import { ArtikelKarte } from '../../components/ArtikelKarte';
import { ArtikelMini } from '../../components/ArtikelMini';
import { DienstleisterBild } from '../../components/DienstleisterBild';
import { NeueMappe } from '../../components/NeueMappe';
import { ProfilBild } from '../../components/ProfilBild';
import { useDienstleister } from '../../dienstleisterDienst';
import { useKonto } from '../../konto';
import { farben, schrift, PLATZ_FUER_LEISTE } from '../../theme';

export default function Profil() {
  const alleDienstleister = useDienstleister();
  const { alleArtikel, favoriten, favoritenDienstleister, mappen, plan } = useAppZustand();
  const { session, profil, profilbildWaehlen, profilbildLoeschen, abmelden, kontoLoeschen: kontoWirklichLoeschen, setGast } = useKonto();
  const [neueMappeOffen, setNeueMappeOffen] = useState(false);
  const [anleitungOffen, setAnleitungOffen] = useState(false);
  const [tab, setTab] = useState<'anzeigen' | 'mappen'>('anzeigen');

  const eigene = alleArtikel.filter((a) => a.verkaeuferin === 'Ich');
  const liste = eigene;

  // Alle Mappen als Kacheln, zuerst die automatische Favoriten-Mappe
  // Erst die Artikel-Mappen, dann die Dienstleister-Mappen; am Ende die Kachel "Neue Mappe"
  type Kachel = { id: string; name: string; ids: string[]; gemeinsam: boolean; mitglieder: number; dienstleister: boolean };
  const ausMappe = (m: (typeof mappen)[number]): Kachel => ({
    id: m.id, name: m.name, ids: m.eintraege.map((e) => e.artikelId), gemeinsam: m.art === 'gemeinsam',
    mitglieder: m.mitglieder.length, dienstleister: m.inhalt === 'dienstleister',
  });
  const kacheln: (Kachel | null)[] = [
    { id: 'favoriten', name: 'Alle Favoriten', ids: favoriten, gemeinsam: false, mitglieder: 1, dienstleister: false },
    ...mappen.filter((m) => m.inhalt === 'artikel').map(ausMappe),
    { id: 'favoriten-dl', name: 'Favorisierte Dienstleister', ids: favoritenDienstleister, gemeinsam: false, mitglieder: 1, dienstleister: true },
    ...mappen.filter((m) => m.inhalt === 'dienstleister').map(ausMappe),
    null,
  ];
  const kachelReihen: (typeof kacheln)[] = [];
  for (let i = 0; i < kacheln.length; i += 2) kachelReihen.push(kacheln.slice(i, i + 2));

  // Konto löschen: Apple verlangt, dass man das direkt in der App kann.
  // Löscht das Konto in Supabase; Profil, Anzeigen, Herzen und Chats verschwinden mit.
  const kontoLoeschen = () =>
    Alert.alert(
      'Konto wirklich löschen?',
      'Deine Anzeigen, Mappen, Favoriten und Nachrichten werden endgültig gelöscht. Das kann nicht rückgängig gemacht werden.',
      [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Konto löschen', style: 'destructive', onPress: async () => {
            if (!session) return Alert.alert('Kein Konto', 'Du siehst dich gerade ohne Konto um.');
            const mitApple = session.user.app_metadata?.provider === 'apple' || (session.user.app_metadata?.providers ?? []).includes('apple');
            const f = await kontoWirklichLoeschen();
            if (f) return Alert.alert('Das hat nicht geklappt', f);
            // Bei „Mit Apple anmelden“ zusätzlich die Verbindung bei Apple trennen (so verlangt es Apple)
            if (mitApple)
              Alert.alert(
                'Dein Konto ist gelöscht',
                'Du hast dich mit Apple angemeldet. Um die Verbindung auch bei Apple zu trennen, öffne auf deinem iPhone Einstellungen, tippe oben auf deinen Namen, dann auf „Anmelden mit Apple“ bzw. „Passwörter & Sicherheit“, wähle Happily Reloved und tippe auf „Nicht mehr verwenden“.',
              );
          } },
      ],
    );

  const appTeilen = () =>
    Share.share({ message: 'Ich suche mein Brautkleid auf Happily Reloved. Lade dir die App herunter und such mit mir: https://happily-reloved.com' });

  // Immer zwei Kacheln nebeneinander
  const reihen: (typeof liste)[] = [];
  for (let i = 0; i < liste.length; i += 2) reihen.push(liste.slice(i, i + 2));

  const [bildLaedt, setBildLaedt] = useState(false);
  async function bildWaehlen() {
    setBildLaedt(true);
    await profilbildWaehlen();
    setBildLaedt(false);
  }
  function bildMenue() {
    if (!profil?.bild_url) return bildWaehlen();
    Alert.alert('Profilbild', undefined, [
      { text: 'Neues Bild wählen', onPress: bildWaehlen },
      {
        text: 'Bild entfernen',
        style: 'destructive',
        onPress: async () => {
          setBildLaedt(true);
          await profilbildLoeschen();
          setBildLaedt(false);
        },
      },
      { text: 'Abbrechen', style: 'cancel' },
    ]);
  }

  return (
    <SafeAreaView style={styles.seite} edges={['top']}>
      <ScrollView contentContainerStyle={styles.inhalt}>
        <View style={styles.kopf}>
          {/* Profilbild: antippen zum Wählen, Ändern oder Entfernen */}
          <Pressable onPress={bildMenue} disabled={!session || bildLaedt} style={{ alignItems: 'center', gap: 4 }}>
            <View style={{ opacity: bildLaedt ? 0.5 : 1 }}>
              <ProfilBild url={profil?.bild_url} name={profil?.name ?? ''} groesse={72} buchstaben={1} />
            </View>
            {!!session && <Text style={styles.bildAendern}>{profil?.bild_url ? 'Ändern' : 'Bild wählen'}</Text>}
          </Pressable>
          <View style={{ gap: 4, flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.name}>{profil?.name || 'Mein Profil'}</Text>
              {/* Abzeichen nach dem Kauf von Premium */}
              {plan !== 'basis' && <Text style={styles.premiumEtikett}>{plan === 'gold' ? '👑 GOLD' : '✨ PREMIUM'}</Text>}
            </View>
            {!session && <Text style={styles.grau} numberOfLines={1}>Ohne Konto (Vorschau)</Text>}
          </View>
          {session ? (
            <Pressable onPress={() => abmelden()} style={styles.kontoKnopf}>
              <Text style={styles.kontoKnopfText}>Abmelden</Text>
            </Pressable>
          ) : (
            <Pressable onPress={() => setGast(false)} style={styles.kontoKnopf}>
              <Text style={styles.kontoKnopfText}>Anmelden</Text>
            </Pressable>
          )}
        </View>

        <Pressable style={styles.anprobe} onPress={() => router.push('/anprobe')}>
          <Text style={{ fontSize: 26 }}>✨</Text>
          <View style={{ flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
              <Text style={styles.anprobeTitel}>Virtuelle Anprobe</Text>
              <Text style={styles.premiumEtikett}>PREMIUM & GOLD</Text>
            </View>
            <Text style={styles.grau}>Probiere Kleider, Schuhe und Schmuck auf einem Foto von dir an.</Text>
          </View>
          <Text style={styles.pfeil}>›</Text>
        </Pressable>


        <View style={styles.tabs}>
          {(['anzeigen', 'mappen'] as const).map((t) => (
            <Pressable key={t} onPress={() => setTab(t)} style={[styles.tab, tab === t && styles.tabAktiv]}>
              <Text style={[styles.tabText, tab === t && { color: farben.bordeaux }]}>
                {t === 'anzeigen' ? `Meine Anzeigen (${eigene.length})` : `Meine Mappen (${kacheln.length - 1})`}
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
                {r.map((k) =>
                  k === null ? (
                    <Pressable key="neu" style={{ flex: 1, gap: 6 }} onPress={() => setNeueMappeOffen(true)}>
                      <View style={[styles.collage, styles.neuKachel]}>
                        <View style={styles.neuPlus}>
                          <View style={styles.neuPlusQuer} />
                          <View style={styles.neuPlusLaengs} />
                        </View>
                      </View>
                      <Text style={styles.mappeName}>Neue Mappe</Text>
                      <Text style={styles.grau}>für Artikel oder Dienstleister</Text>
                    </Pressable>
                  ) : (
                  <Pressable key={k.id} style={{ flex: 1, gap: 6 }} onPress={() => router.push(`/mappe/${k.id}`)}>
                    <View style={styles.collage}>
                      {[0, 1, 2, 3].map((n) => {
                        const d = k.dienstleister ? alleDienstleister.find((x) => x.id === k.ids[n]) : undefined;
                        return d ? (
                          <DienstleisterBild key={n} art={d.art} uri={d.titelbild} groesse={74} />
                        ) : (
                          <ArtikelMini key={n} artikel={k.dienstleister ? undefined : alleArtikel.find((a) => a.id === k.ids[n])} groesse={74} rund={8} />
                        );
                      })}
                    </View>
                    <Text style={styles.mappeName} numberOfLines={1}>{k.name}</Text>
                    <Text style={styles.grau}>
                      {k.ids.length} {k.dienstleister ? 'Dienstleister' : 'Artikel'}{k.gemeinsam ? ` · gemeinsam (${k.mitglieder})` : ''}
                    </Text>
                  </Pressable>
                  ),
                )}
                {r.length === 1 && <View style={{ flex: 1 }} />}
              </View>
            ))}
            <Text style={styles.grau}>Tipp: Halte einen Artikel oder Dienstleister in der Übersicht lange gedrückt, um ihn direkt in eine Mappe zu legen.</Text>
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


        {/* Hilfe & Konto */}
        <View style={styles.liste}>
          <Pressable style={styles.listenZeile} onPress={() => setAnleitungOffen(true)}>
            <Text style={styles.listenText}>So funktioniert die App</Text>
            <Text style={styles.pfeilKlein}>›</Text>
          </Pressable>
          {([
            ['Häufige Fragen (FAQ)', '/faq'],
            ['Support kontaktieren', '/support'],
            ['Datenschutz (DSGVO)', '/datenschutz'],
            ['Nutzungsbedingungen (AGB)', '/agb'],
            ['Impressum', '/impressum'],
            ['Lizenzen', '/lizenzen'],
          ] as const).map(([text, ziel]) => (
            <Pressable key={ziel} style={styles.listenZeile} onPress={() => router.push(ziel)}>
              <Text style={styles.listenText}>{text}</Text>
              <Text style={styles.pfeilKlein}>›</Text>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={kontoLoeschen} style={{ alignItems: 'center', padding: 8 }}>
          <Text style={styles.loeschen}>Konto löschen</Text>
        </Pressable>
      </ScrollView>
      <Anleitung sichtbar={anleitungOffen} fertig={() => setAnleitungOffen(false)} />
      <NeueMappe
        sichtbar={neueMappeOffen}
        schliessen={(id) => {
          setNeueMappeOffen(false);
          if (id) router.push(`/mappe/${id}`);
        }}
      />
    </SafeAreaView>
  );
}


const styles = StyleSheet.create({
  kontoKnopf: { borderWidth: 1, borderColor: farben.linie, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  kontoKnopfText: { color: farben.bordeaux, fontSize: 13, fontFamily: schrift.textMittel },
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: 20, gap: 20, paddingBottom: PLATZ_FUER_LEISTE },
  kopf: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  bildAendern: { fontSize: 12, color: farben.bordeaux, fontFamily: schrift.textMittel },
  name: { fontSize: 26, fontWeight: '600', color: farben.text, fontFamily: schrift.titel },
  grau: { fontSize: 13, color: farben.grau },
  tabs: { flexDirection: 'row', backgroundColor: farben.flaeche, borderRadius: 12, padding: 4, gap: 4 },
  tab: { flex: 1, minHeight: 44, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  tabAktiv: { backgroundColor: farben.weiss },
  tabText: { fontSize: 14, fontWeight: '600', color: farben.grau },
  leer: { color: farben.grau, fontSize: 14, textAlign: 'center', marginVertical: 16 },
  premiumEtikett: {
    fontSize: 10, letterSpacing: 1.5, color: farben.weiss, backgroundColor: farben.gold,
    paddingHorizontal: 7, paddingVertical: 2, borderRadius: 6, overflow: 'hidden', fontFamily: schrift.textMittel,
  },
  premiumZeile: {
    flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 10, paddingHorizontal: 14,
    borderRadius: 14, borderWidth: 1, borderColor: farben.gold, backgroundColor: farben.goldHell,
  },
  premiumZeileText: { flex: 1, fontSize: 13, lineHeight: 18, color: farben.text, fontFamily: schrift.text },
  pfeilGold: { fontSize: 20, color: farben.gold },
  anprobe: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16,
    backgroundColor: farben.bordeauxHell,
  },
  anprobeTitel: { fontSize: 16, fontWeight: '600', color: farben.bordeaux },
  pfeil: { fontSize: 26, color: farben.bordeaux },
  tipp: { backgroundColor: farben.goldHell, borderRadius: 16, padding: 14, gap: 4 },
  tippTitel: { fontSize: 15, fontWeight: '600', color: farben.text },
  collage: { flexDirection: 'row', flexWrap: 'wrap', gap: 4, padding: 4, borderRadius: 14, backgroundColor: farben.weiss, borderWidth: 1, borderColor: farben.linie, justifyContent: 'center' },
  liste: { backgroundColor: farben.weiss, borderRadius: 16, borderWidth: 1, borderColor: farben.linie, overflow: 'hidden', marginTop: 8 },
  listenZeile: { flexDirection: 'row', alignItems: 'center', minHeight: 52, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: farben.flaeche },
  listenText: { flex: 1, fontSize: 15, color: farben.text },
  pfeilKlein: { fontSize: 22, color: farben.grau },
  loeschen: { fontSize: 14, color: '#B3261E', fontWeight: '500' },
  neuKachel: { height: 164, flexDirection: 'column', flexWrap: 'nowrap', alignItems: 'center', justifyContent: 'center', borderStyle: 'dashed', borderColor: farben.bordeaux, backgroundColor: farben.bordeauxHell },
  neuPlus: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  neuPlusQuer: { position: 'absolute', width: 48, height: 3, borderRadius: 2, backgroundColor: farben.bordeaux },
  neuPlusLaengs: { position: 'absolute', width: 3, height: 48, borderRadius: 2, backgroundColor: farben.bordeaux },
  mappeName: { fontSize: 15, fontWeight: '600', color: farben.text },
  einladen: { height: 48, borderRadius: 14, borderWidth: 1.5, borderColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  einladenText: { color: farben.bordeaux, fontSize: 15, fontWeight: '600' },
  zeile: { flexDirection: 'row', justifyContent: 'space-between', padding: 14, borderTopWidth: 1, borderTopColor: farben.flaeche },
  text: { fontSize: 14, color: farben.text },
});
