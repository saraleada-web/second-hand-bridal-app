// Mitgliedschaft im Profil: wie lange noch gratis, danach Jahresgebühr. Vor dem Bezahlen: Aktionscode eingeben.
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { euro, GRATIS_TAGE, JAHRESGEBUEHR_EURO, START_AKTION } from '../preise';
import { farben, schrift } from '../theme';

const datum = (ms: number) => new Date(ms).toLocaleDateString('de-AT', { day: 'numeric', month: 'long', year: 'numeric' });

export function MitgliedschaftBox() {
  const { mitgliedschaft, codeEinloesen } = useAppZustand();
  const [code, setCode] = useState('');
  const [meldung, setMeldung] = useState<{ ok: boolean; text: string } | null>(null);
  const { gratisBis } = mitgliedschaft;

  return (
    <View style={styles.box}>
      <Text style={styles.titel}>Mitgliedschaft</Text>
      <Text style={styles.text}>
        {gratisBis === null
          ? `Sobald du deinen ersten Artikel einstellst, ist alles ${GRATIS_TAGE} Tage kostenlos.`
          : gratisBis > Date.now()
          ? `Kostenlos bis ${datum(gratisBis)}. Danach ${euro(JAHRESGEBUEHR_EURO)} pro Jahr für dein Konto.`
          : `Dein kostenloser Zeitraum ist vorbei. Weiter geht es mit ${euro(JAHRESGEBUEHR_EURO)} pro Jahr (Bezahlung kommt später).`}
      </Text>

      {mitgliedschaft.code ? (
        <Text style={[styles.text, { color: farben.salbeiText }]}>Aktionscode {mitgliedschaft.code} eingelöst ✓</Text>
      ) : (
        <>
          <Text style={styles.klein}>
            Hast du einen Aktionscode? Damit bekommst du {START_AKTION.monate} Monate gratis dazu, bevor du bezahlst.
          </Text>
          <View style={styles.zeile}>
            <TextInput
              value={code}
              onChangeText={(t) => { setCode(t); setMeldung(null); }}
              placeholder="Aktionscode"
              placeholderTextColor={farben.grau}
              autoCapitalize="characters"
              autoCorrect={false}
              style={styles.eingabe}
            />
            <Pressable
              style={[styles.knopf, !code.trim() && { opacity: 0.4 }]}
              disabled={!code.trim()}
              onPress={() => setMeldung(codeEinloesen(code))}
            >
              <Text style={styles.knopfText}>Einlösen</Text>
            </Pressable>
          </View>
        </>
      )}
      {meldung && <Text style={[styles.klein, { color: meldung.ok ? farben.salbeiText : '#C62828' }]}>{meldung.text}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { backgroundColor: farben.goldHell, borderRadius: 16, padding: 16, gap: 10 },
  titel: { fontFamily: schrift.titel, fontSize: 20, color: farben.text },
  text: { fontSize: 14, lineHeight: 20, color: farben.text },
  klein: { fontSize: 13, lineHeight: 18, color: farben.grau },
  zeile: { flexDirection: 'row', gap: 8 },
  eingabe: {
    flex: 1, height: 46, borderRadius: 12, paddingHorizontal: 14, backgroundColor: farben.weiss,
    borderWidth: 1, borderColor: farben.linie, fontSize: 15, color: farben.text, letterSpacing: 1,
  },
  knopf: { paddingHorizontal: 16, borderRadius: 12, backgroundColor: farben.bordeaux, justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontWeight: '600', fontSize: 14 },
});
