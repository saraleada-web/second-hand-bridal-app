// Eine Kachel in der Artikel-Liste (Startseite und Profil).
import { Link } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { istGeboostet } from '../appZustand';
import { Artikel, preisText } from '../daten';
import { farben } from '../theme';
import { ArtikelZeichnung } from './Icons';
import { LikePille } from './LikePille';
import { MappenAuswahl } from './MappenAuswahl';

export function groessenAnzeige(a: Artikel): string {
  if (a.schleier) return a.schleier.laenge + (a.schleier.laengeCm ? ` · ${a.schleier.laengeCm} cm` : '');
  if (a.schmuck) return a.deGroesse !== null ? `${a.schmuck.art} · DE ${a.deGroesse}` : `${a.schmuck.art} · ${a.schmuck.umfang}`;
  if (a.deGroesse === null) return a.groessenText ?? '';
  // Start in Österreich: angezeigt wird nur die DE/EU-Größe (beim Verkaufen kann jedes System gewählt werden)
  return `Gr. ${a.deGroesse} (DE/EU)`;
}

export function ArtikelKarte({ artikel }: { artikel: Artikel }) {
  // Lange gedrückt halten: direkt in eine Mappe legen
  const [mappenOffen, setMappenOffen] = useState(false);

  return (
    <>
    <Link href={`/artikel/${artikel.id}`} asChild>
      <Pressable style={StyleSheet.flatten([styles.karte, artikel.status === 'verkauft' && styles.verkauft])} onLongPress={() => setMappenOffen(true)} delayLongPress={350}>
        <View style={[styles.bild, { backgroundColor: artikel.bildFarbe }]}>
          {artikel.fotos?.length ? (
            <Image source={{ uri: artikel.fotos[0] }} style={StyleSheet.absoluteFill} />
          ) : (
            <ArtikelZeichnung kategorie={artikel.kategorie} farbe={farben.gold} groesse={120} />
          )}
          <LikePille artikel={artikel} />
          <Text style={styles.km}>{artikel.km} km</Text>
          {istGeboostet(artikel) && artikel.status !== 'verkauft' && <Text style={styles.boost}>🚀 Boost</Text>}
          {artikel.status === 'reserviert' && <Text style={styles.status}>Reserviert</Text>}
          {artikel.status === 'verkauft' && <Text style={[styles.status, styles.statusVerkauft]}>Verkauft</Text>}
        </View>
        <Text style={styles.preis}>{preisText(artikel.preis)}</Text>
        <Text style={styles.marke} numberOfLines={1}>
          {artikel.marke} · {artikel.titel}
        </Text>
        <Text style={styles.meta} numberOfLines={1}>
          {groessenAnzeige(artikel)}
        </Text>
      </Pressable>
    </Link>
    <MappenAuswahl artikelId={artikel.id} titel={artikel.titel} sichtbar={mappenOffen} schliessen={() => setMappenOffen(false)} />
    </>
  );
}

const styles = StyleSheet.create({
  karte: { flex: 1, gap: 4 },
  bild: { height: 200, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 4, overflow: 'hidden' },
  km: {
    position: 'absolute', left: 10, bottom: 10, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999,
    overflow: 'hidden', backgroundColor: 'rgba(255,255,255,0.92)', fontSize: 12, fontWeight: '500', color: farben.salbeiText,
  },
  boost: {
    position: 'absolute', right: 10, bottom: 10, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999,
    overflow: 'hidden', backgroundColor: farben.gold, fontSize: 11, fontWeight: '600', color: farben.weiss,
  },
  // Verkauft: ausgegraut, aber weiter sichtbar (nur im eigenen Profil)
  verkauft: { opacity: 0.45 },
  status: {
    position: 'absolute', right: 10, top: 10, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999,
    overflow: 'hidden', backgroundColor: farben.text, fontSize: 11, fontWeight: '600', color: farben.weiss,
  },
  statusVerkauft: { backgroundColor: farben.grau },
  preis: { fontSize: 16, fontWeight: '600', color: farben.text },
  marke: { fontSize: 13, color: farben.text },
  meta: { fontSize: 12, color: farben.grau },
});
