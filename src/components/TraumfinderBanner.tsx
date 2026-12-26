// Einladung zur Fotosuche auf der Startseite (bewusst ein eigener Streifen, kein Kamera-Symbol im Suchfeld).
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { farben, schrift } from '../theme';
import { BuegelRing } from './BuegelRing';
import { ArtikelZeichnung } from './Icons';

export function TraumfinderBanner() {
  return (
    <Link href="/traumfinder" asChild>
      <Pressable style={styles.streifen} accessibilityRole="button" accessibilityLabel="Traumfinder: mit einem Foto ähnliche Artikel finden">
        <BuegelRing groesse={46}>
          <ArtikelZeichnung kategorie="Brautkleid" farbe={farben.bordeaux} groesse={30} />
        </BuegelRing>
        <View style={{ flex: 1, gap: 1 }}>
          <Text style={styles.titel}>Traumfinder</Text>
          <Text style={styles.text}>Zeig uns ein Foto, wir finden Ähnliches</Text>
        </View>
        <Text style={styles.pfeil}>›</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  streifen: {
    flexDirection: 'row', alignItems: 'center', gap: 14, paddingHorizontal: 16, paddingVertical: 10,
    borderRadius: 18, backgroundColor: farben.bordeauxHell,
  },
  titel: { fontFamily: schrift.titel, fontSize: 20, lineHeight: 23, color: farben.bordeaux },
  text: { fontSize: 13, color: farben.text },
  pfeil: { fontSize: 24, color: farben.bordeaux },
});
