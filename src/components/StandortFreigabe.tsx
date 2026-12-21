// Standort im Umkreis-Fenster: freigeben (das Handy fragt um Erlaubnis) oder die Stadt selbst wählen.
import { useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { ORTE } from '../orte';
import { standortHolen } from '../standort';
import { farben, schrift } from '../theme';
import { PinIcon } from './Icons';
import { OrtAuswahl } from './OrtAuswahl';

export function StandortFreigabe() {
  const { standort, setStandort } = useAppZustand();
  const [laedt, setLaedt] = useState(false);
  const [stadtWaehlen, setStadtWaehlen] = useState(false);

  async function freigeben() {
    setLaedt(true);
    setStandort(await standortHolen(true));
    setLaedt(false);
  }

  if (stadtWaehlen) {
    return (
      <View style={[styles.box, { flexDirection: 'column', alignItems: 'stretch' }]}>
        <Text style={styles.titel}>Wo suchst du?</Text>
        <OrtAuswahl
          orte={ORTE['Österreich']}
          wert={null}
          aendern={(o) => {
            if (o) setStandort({ status: 'erlaubt', breite: o.breite, laenge: o.laenge, ort: o.name, manuell: true });
            setStadtWaehlen(false);
          }}
        />
        <Text style={styles.link} onPress={() => setStadtWaehlen(false)}>Abbrechen</Text>
      </View>
    );
  }

  if (standort.status === 'erlaubt') {
    return (
      <View style={[styles.box, styles.ok]}>
        <PinIcon farbe={farben.bordeaux} groesse={16} />
        <Text style={[styles.text, { flex: 1 }]}>
          {standort.manuell ? 'Gewählte Stadt' : 'Dein Standort'}: {standort.ort ?? 'gefunden'}
        </Text>
        <Text style={styles.link} onPress={() => setStadtWaehlen(true)}>ändern</Text>
      </View>
    );
  }

  return (
    <View style={[styles.box, { flexDirection: 'column', alignItems: 'stretch' }]}>
      <Text style={styles.titel}>Wo bist du?</Text>
      <Text style={styles.text}>
        {standort.status === 'abgelehnt'
          ? 'Du hast den Standort nicht freigegeben. Du kannst das in den Einstellungen ändern oder einfach deine Stadt wählen.'
          : 'Damit wir dir Artikel in deiner Nähe zeigen können, brauchen wir deinen Standort. Dein genauer Standort bleibt auf deinem Handy.'}
      </Text>
      <View style={{ flexDirection: 'row', gap: 8, marginTop: 4 }}>
        <Pressable
          style={styles.knopf}
          onPress={standort.status === 'abgelehnt' ? () => Linking.openSettings() : freigeben}
          disabled={laedt}
        >
          {laedt ? (
            <ActivityIndicator color={farben.weiss} />
          ) : (
            <Text style={styles.knopfText}>{standort.status === 'abgelehnt' ? 'Einstellungen' : 'Standort freigeben'}</Text>
          )}
        </Pressable>
        <Pressable style={[styles.knopf, styles.knopfHell]} onPress={() => setStadtWaehlen(true)}>
          <Text style={[styles.knopfText, { color: farben.bordeaux }]}>Stadt wählen</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row', alignItems: 'center', gap: 10, padding: 14, borderRadius: 16,
    backgroundColor: farben.weiss, borderWidth: 1, borderColor: farben.linie,
  },
  ok: { paddingVertical: 10, backgroundColor: farben.bordeauxHell, borderColor: farben.bordeauxHell, gap: 8 },
  titel: { fontFamily: schrift.titel, fontSize: 18, color: farben.text },
  text: { fontSize: 13, lineHeight: 18, color: farben.text, fontFamily: schrift.text, flexShrink: 1 },
  link: { fontSize: 13, color: farben.bordeaux, fontFamily: schrift.textMittel },
  knopf: { flex: 1, paddingHorizontal: 12, height: 42, borderRadius: 21, backgroundColor: farben.bordeaux, justifyContent: 'center', alignItems: 'center' },
  knopfHell: { backgroundColor: farben.weiss, borderWidth: 1, borderColor: farben.bordeaux },
  knopfText: { color: farben.weiss, fontSize: 14, fontFamily: schrift.textMittel },
});
