// Die km-Bubble oben rechts: zeigt den Umkreis und öffnet die Karte zum Ändern.
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useAppZustand } from '../appZustand';
import { farben } from '../theme';
import { PinIcon } from './Icons';

export function UmkreisBubble() {
  const { filter } = useAppZustand();
  return (
    <Link href="/umkreis" asChild>
      <Pressable style={styles.ort} accessibilityLabel={`Umkreis ${filter.umkreisKm} Kilometer ändern`}>
        <PinIcon farbe={farben.bordeaux} groesse={16} />
        <Text style={styles.ortText}>{filter.umkreisKm} km</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  ort: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 12,
    borderRadius: 999, backgroundColor: farben.bordeauxHell,
  },
  ortText: { color: farben.bordeaux, fontSize: 13, fontWeight: '500' },
});
