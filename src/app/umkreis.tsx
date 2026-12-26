// Umkreis wählen: öffnet sich über den km-Knopf auf der Startseite.
// Schieberegler auf den Kilometer genau (höchstens 1000 km), Karte mit Umkreis und die Standort-Freigabe.
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { passtZumFilter, useAppZustand } from '../appZustand';
import { KarteUmkreis } from '../components/KarteUmkreis';
import { KmRegler } from '../components/KmRegler';
import { StandortFreigabe } from '../components/StandortFreigabe';
import { farben, MAX_UMKREIS_KM, schrift } from '../theme';

export default function Umkreis() {
  const { filter, setFilter, alleArtikel, standort } = useAppZustand();
  // Mitte der Karte: eigener Standort, sonst vorerst Linz als Beispiel
  const mitte = standort.status === 'erlaubt' ? standort : { breite: 48.306, laenge: 14.286 };
  const [km, setKm] = useState(filter.umkreisKm);

  // So viele Artikel würde sie mit dieser Auswahl sehen
  const treffer = alleArtikel.filter((a) => passtZumFilter(a, { ...filter, umkreisKm: km }));

  return (
    <View style={styles.seite}>
      <ScrollView contentContainerStyle={styles.inhalt} keyboardShouldPersistTaps="handled">
        <Text style={styles.titel}>Wie weit würdest du für dein Traumkleid fahren?</Text>
        <Text style={styles.untertitel}>Beispielsweise für eine mögliche Anprobe und zum Abholen. Du siehst nur Artikel in diesem Umkreis.</Text>

        <StandortFreigabe />

        <View style={styles.anzeige}>
          <Text style={styles.zahl}>{km}</Text>
          <Text style={styles.einheit}>km</Text>
        </View>
        <KmRegler min={1} max={MAX_UMKREIS_KM} wert={km} aendern={setKm} />
        <KarteUmkreis mitte={mitte} km={km} />
        {standort.status !== 'erlaubt' && (
          <Text style={styles.untertitel}>Die Karte zeigt Linz als Beispiel, bis du deinen Standort freigibst oder deine Stadt wählst.</Text>
        )}
      </ScrollView>

      <View style={styles.fuss}>
        <Pressable
          style={styles.knopf}
          onPress={() => {
            setFilter({ umkreisKm: km });
            router.back();
          }}
        >
          <Text style={styles.knopfText}>{treffer.length} Artikel in {km} km anzeigen</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: 20, gap: 18 },
  titel: { fontFamily: schrift.titel, fontSize: 28, lineHeight: 32, color: farben.bordeaux },
  untertitel: { fontSize: 14, lineHeight: 20, color: farben.grau, marginTop: -10 },
  anzeige: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 6, marginTop: 10 },
  zahl: { fontFamily: schrift.titel, fontSize: 64, color: farben.bordeaux },
  einheit: { fontSize: 20, color: farben.grau },
  fuss: { padding: 20, paddingBottom: 32, backgroundColor: farben.weiss, borderTopWidth: 1, borderTopColor: farben.linie },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontWeight: '600' },
});
