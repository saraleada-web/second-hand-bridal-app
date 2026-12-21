// Die km-Bubble oben rechts: zeigt den Umkreis und öffnet die Karte zum Ändern.
import { Link } from 'expo-router';
import { Pressable, StyleSheet, Text } from 'react-native';
import { useAppZustand } from '../appZustand';
import { farben } from '../theme';
import { Glas } from './Glas';
import { PinIcon } from './Icons';

export function UmkreisBubble() {
  const { filter } = useAppZustand();
  return (
    <Link href="/umkreis" asChild>
      <Pressable accessibilityLabel={`Umkreis ${filter.umkreisKm} Kilometer ändern`}>
        <Glas style={styles.ort} farbe="rgba(249,233,239,0.7)" interaktiv>
          <PinIcon farbe={farben.bordeaux} groesse={16} />
          <Text style={styles.ortText}>{filter.umkreisKm} km</Text>
        </Glas>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  ort: {
    flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 12,
    borderRadius: 999,
  },
  ortText: { color: farben.bordeaux, fontSize: 13, fontWeight: '500' },
});
