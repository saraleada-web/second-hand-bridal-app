// Standort abfragen: erst erklären, dann (nach Tippen) die Erlaubnis des Handys einholen.
import * as Location from 'expo-location';
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { farben, schrift } from '../theme';
import { PinIcon } from './Icons';

export function StandortFreigabe() {
  const { standort, setStandort } = useAppZustand();
  const [laedt, setLaedt] = useState(false);

  async function freigeben() {
    setLaedt(true);
    try {
      const erlaubnis = await Location.requestForegroundPermissionsAsync();
      if (!erlaubnis.granted) {
        setStandort({ status: 'abgelehnt' });
        return;
      }
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const { latitude: breite, longitude: laenge } = pos.coords;
      let ort: string | undefined;
      try {
        const [adresse] = await Location.reverseGeocodeAsync({ latitude: breite, longitude: laenge });
        ort = adresse?.city ?? adresse?.subregion ?? undefined;
      } catch {
        // Ortsname ist nur schön, nicht nötig
      }
      setStandort({ status: 'erlaubt', breite, laenge, ort });
    } catch {
      setStandort({ status: 'abgelehnt' });
    } finally {
      setLaedt(false);
    }
  }

  if (standort.status === 'erlaubt') {
    return (
      <View style={[styles.box, styles.ok]}>
        <PinIcon farbe={farben.bordeaux} groesse={16} />
        <Text style={styles.text}>Dein Standort: {standort.ort ?? 'gefunden'}</Text>
      </View>
    );
  }

  return (
    <View style={styles.box}>
      <View style={{ flex: 1, gap: 4 }}>
        <Text style={styles.titel}>Wo bist du?</Text>
        <Text style={styles.text}>
          {standort.status === 'abgelehnt'
            ? 'Du hast den Standort nicht freigegeben. Du kannst das jederzeit in den Einstellungen ändern.'
            : 'Damit wir dir Artikel in deiner Nähe zeigen können, brauchen wir deinen Standort. Wir fragen dich vorher um Erlaubnis.'}
        </Text>
      </View>
      <Pressable
        style={styles.knopf}
        onPress={standort.status === 'abgelehnt' ? () => Linking.openSettings() : freigeben}
        disabled={laedt}
      >
        {laedt ? (
          <ActivityIndicator color={farben.weiss} />
        ) : (
          <Text style={styles.knopfText}>{standort.status === 'abgelehnt' ? 'Einstellungen' : 'Freigeben'}</Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16,
    backgroundColor: farben.weiss, borderWidth: 1, borderColor: farben.linie,
  },
  ok: { paddingVertical: 10, backgroundColor: farben.bordeauxHell, borderColor: farben.bordeauxHell, gap: 8 },
  titel: { fontFamily: schrift.titel, fontSize: 18, color: farben.text },
  text: { fontSize: 13, lineHeight: 18, color: farben.text, fontFamily: schrift.text, flexShrink: 1 },
  knopf: { paddingHorizontal: 16, height: 40, borderRadius: 20, backgroundColor: farben.bordeaux, justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontFamily: schrift.textMittel, fontSize: 13 },
});
