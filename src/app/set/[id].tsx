// Das ganze Set eines Brautkleids: Kleid und jedes weitere Teil mit eigenen Fotos.
import { useLocalSearchParams } from 'expo-router';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppZustand } from '../../appZustand';
import { ArtikelZeichnung } from '../../components/Icons';
import { Kategorie, preisText, setTeilKategorie } from '../../daten';
import { farben, schrift } from '../../theme';

function Fotos({ fotos, kategorie, hintergrund }: { fotos: string[]; kategorie: Kategorie; hintergrund: string }) {
  if (fotos.length === 0) {
    return (
      <View style={[styles.platzhalter, { backgroundColor: hintergrund }]}>
        <ArtikelZeichnung kategorie={kategorie} farbe={farben.gold} groesse={110} />
      </View>
    );
  }
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8 }}>
      {fotos.map((uri, i) => (
        <Image key={uri + i} source={{ uri }} style={styles.foto} />
      ))}
    </ScrollView>
  );
}

export default function SetAnsicht() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { alleArtikel } = useAppZustand();
  const a = alleArtikel.find((x) => x.id === id);
  if (!a) return null;
  const teile = a.setTeile ?? [];

  return (
    <ScrollView style={styles.seite} contentContainerStyle={styles.inhalt}>
      <Text style={styles.titel}>Das ganze Set</Text>
      <Text style={styles.grau}>
        {a.titel} · {preisText(a.preis)} für alles zusammen · {teile.length + 1} Teile
      </Text>

      <View style={styles.teil}>
        <Text style={styles.teilTitel}>1. Kleid</Text>
        <Text style={styles.text}>{a.marke} · {a.kleid?.schnitt}</Text>
        <Fotos fotos={a.fotos ?? []} kategorie="Brautkleider" hintergrund={a.bildFarbe} />
      </View>

      {teile.map((t, i) => (
        <View key={t.teil} style={styles.teil}>
          <Text style={styles.teilTitel}>{i + 2}. {t.teil}</Text>
          {t.beschreibung ? <Text style={styles.text}>{t.beschreibung}</Text> : null}
          <Fotos fotos={t.fotos} kategorie={setTeilKategorie(t.teil)} hintergrund={farben.goldHell} />
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: 20, gap: 16, paddingBottom: 40 },
  titel: { fontFamily: schrift.titel, fontSize: 30, color: farben.bordeaux },
  grau: { fontSize: 13, color: farben.grau, marginTop: -8 },
  teil: { backgroundColor: farben.weiss, borderRadius: 18, padding: 14, gap: 8, borderWidth: 1, borderColor: farben.linie },
  teilTitel: { fontFamily: schrift.titel, fontSize: 22, color: farben.text },
  text: { fontSize: 14, color: farben.text },
  platzhalter: { height: 170, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  foto: { width: 130, height: 170, borderRadius: 12 },
});
