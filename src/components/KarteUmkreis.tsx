// Karte mit Umkreis: Kreis um einen Mittelpunkt (Standort oder Hochzeitsort), optional mit Punkten.
// react-native-maps ist in Expo Go enthalten (iPhone: Apple Karten).
import { StyleSheet, View } from 'react-native';
import MapView, { Circle, Marker } from 'react-native-maps';
import { farben } from '../theme';

type Punkt = { breite: number; laenge: number };
type Props = {
  mitte: Punkt;
  km: number;
  punkte?: (Punkt & { id: string; titel: string })[];
  hoehe?: number;
};

export function KarteUmkreis({ mitte, km, punkte = [], hoehe = 240 }: Props) {
  // Ausschnitt so wählen, dass der ganze Kreis zu sehen ist
  const breiteDelta = Math.max((km * 2.4) / 111, 0.02);
  const laengeDelta = breiteDelta / Math.cos((mitte.breite * Math.PI) / 180);
  return (
    <View style={[styles.rahmen, { height: hoehe }]}>
      <MapView
        style={StyleSheet.absoluteFill}
        region={{ latitude: mitte.breite, longitude: mitte.laenge, latitudeDelta: breiteDelta, longitudeDelta: laengeDelta }}
        pitchEnabled={false}
        rotateEnabled={false}
      >
        <Circle
          center={{ latitude: mitte.breite, longitude: mitte.laenge }}
          radius={km * 1000}
          strokeColor={farben.bordeaux}
          strokeWidth={2}
          fillColor="rgba(185,76,114,0.12)"
        />
        <Marker coordinate={{ latitude: mitte.breite, longitude: mitte.laenge }} pinColor={farben.bordeaux} />
        {punkte.map((p) => (
          <Marker key={p.id} coordinate={{ latitude: p.breite, longitude: p.laenge }} title={p.titel} pinColor={farben.gold} />
        ))}
      </MapView>
    </View>
  );
}

const styles = StyleSheet.create({
  rahmen: { borderRadius: 16, overflow: 'hidden', backgroundColor: farben.flaeche },
});
