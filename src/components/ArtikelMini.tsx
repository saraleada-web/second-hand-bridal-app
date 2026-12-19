// Kleines Vorschaubild eines Artikels (Foto oder Zeichnung), z. B. für Mappen.
import { Image, StyleSheet, View } from 'react-native';
import { Artikel } from '../daten';
import { farben } from '../theme';
import { ArtikelZeichnung } from './Icons';

export function ArtikelMini({ artikel, groesse, rund = 10 }: { artikel?: Artikel; groesse: number; rund?: number }) {
  return (
    <View style={[styles.bild, { width: groesse, height: groesse, borderRadius: rund, backgroundColor: artikel?.bildFarbe ?? farben.flaeche }]}>
      {artikel?.fotos?.length ? (
        <Image source={{ uri: artikel.fotos[0] }} style={StyleSheet.absoluteFill} />
      ) : artikel ? (
        <ArtikelZeichnung kategorie={artikel.kategorie} farbe={farben.gold} groesse={groesse * 0.7} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  bild: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
