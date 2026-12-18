// Eine Kachel in der Artikel-Liste (Startseite und Profil).
import { Link } from 'expo-router';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { Artikel, preisText } from '../daten';
import { vonDE } from '../groessen';
import { farben } from '../theme';
import { ArtikelZeichnung, HerzIcon } from './Icons';

export function groessenAnzeige(a: Artikel, system: 'DE' | 'FR' | 'IT' | 'UK' | 'US'): string {
  if (a.schleier) return a.schleier.laenge + (a.schleier.laengeCm ? ` · ${a.schleier.laengeCm} cm` : '');
  if (a.schmuck) return a.deGroesse !== null ? `${a.schmuck.art} · DE ${a.deGroesse}` : `${a.schmuck.art} · ${a.schmuck.umfang}`;
  if (a.deGroesse === null) return a.groessenText ?? '';
  if (system === 'DE') return `DE ${a.deGroesse} · IT ${vonDE(a.deGroesse, 'IT')}`;
  return `${system} ${vonDE(a.deGroesse, system)} · DE ${a.deGroesse}`;
}

export function ArtikelKarte({ artikel }: { artikel: Artikel }) {
  const { filter, favoriten, favoritUmschalten } = useAppZustand();
  const istFavorit = favoriten.includes(artikel.id);

  return (
    <Link href={`/artikel/${artikel.id}`} asChild>
      <Pressable style={styles.karte}>
        <View style={[styles.bild, { backgroundColor: artikel.bildFarbe }]}>
          {artikel.fotos?.length ? (
            <Image source={{ uri: artikel.fotos[0] }} style={StyleSheet.absoluteFill} />
          ) : (
            <ArtikelZeichnung kategorie={artikel.kategorie} farbe={farben.gold} groesse={120} />
          )}
          <Pressable
            onPress={() => favoritUmschalten(artikel.id)}
            accessibilityLabel="Merken"
            hitSlop={8}
            style={styles.herz}
          >
            <HerzIcon farbe={farben.bordeaux} gefuellt={istFavorit} />
          </Pressable>
          <Text style={styles.km}>{artikel.km} km</Text>
        </View>
        <Text style={styles.preis}>{preisText(artikel.preis)}</Text>
        <Text style={styles.marke} numberOfLines={1}>
          {artikel.marke} · {artikel.titel}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {groessenAnzeige(artikel, filter.groessenSystem)}
        </Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  karte: { flex: 1, gap: 4 },
  bild: { height: 200, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 4, overflow: 'hidden' },
  herz: {
    position: 'absolute', top: 10, right: 10, width: 34, height: 34, borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.9)', alignItems: 'center', justifyContent: 'center',
  },
  km: {
    position: 'absolute', left: 10, bottom: 10, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999,
    overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.92)', fontSize: 12, fontWeight: '500', color: farben.salbeiText,
  },
  preis: { fontSize: 16, fontWeight: '600', color: farben.text },
  marke: { fontSize: 13, color: farben.text },
  meta: { fontSize: 12, color: farben.grau },
});
