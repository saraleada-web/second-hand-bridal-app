// Herz mit Anzahl, oben links auf dem Bild. Tippen = merken oder nicht mehr merken.
import { Pressable, StyleSheet, Text } from 'react-native';
import { useAppZustand } from '../appZustand';
import { Artikel } from '../daten';
import { farben, schrift } from '../theme';
import { HerzIcon } from './Icons';

export function LikePille({ artikel, gross }: { artikel: Artikel; gross?: boolean }) {
  const { favoriten, favoritUmschalten, likeAnzahl } = useAppZustand();
  return (
    <HerzPille
      anzahl={likeAnzahl(artikel)}
      gemerkt={favoriten.includes(artikel.id)}
      umschalten={() => favoritUmschalten(artikel.id)}
      gross={gross}
    />
  );
}

/** Herz mit Zahl, für Artikel und Dienstleister */
export function HerzPille({ anzahl, gemerkt, umschalten, gross }: { anzahl: number; gemerkt: boolean; umschalten: () => void; gross?: boolean }) {
  return (
    <Pressable
      onPress={umschalten}
      accessibilityLabel={gemerkt ? 'Nicht mehr merken' : 'Merken'}
      hitSlop={8}
      style={[styles.pille, gross && styles.gross, gemerkt && styles.aktiv]}
    >
      <HerzIcon farbe={gemerkt ? farben.weiss : farben.bordeaux} groesse={gross ? 18 : 15} gefuellt={gemerkt} />
      <Text style={[styles.zahl, gross && { fontSize: 15 }, gemerkt && { color: farben.weiss }]}>{anzahl}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pille: {
    position: 'absolute', top: 10, left: 10, flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 10, height: 30, borderRadius: 15, backgroundColor: 'rgba(255,255,255,0.94)',
  },
  gross: { top: 16, left: 16, height: 40, borderRadius: 20, paddingHorizontal: 14 },
  aktiv: { backgroundColor: farben.bordeaux },
  zahl: { fontFamily: schrift.textMittel, fontSize: 13, color: farben.bordeaux },
});
