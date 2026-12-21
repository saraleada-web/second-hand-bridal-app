// Premium für Käuferinnen: einmalig 2,99 € (kein Abo).
// Schaltet frei: virtuelle Anprobe (hervorgehoben) und unbegrenzt Verkäuferinnen anschreiben.
// Im Prototyp wird Premium sofort ohne Bezahlung freigeschaltet. Die echte Bezahlung kommt später
// als In-App-Kauf über den App Store / Google Play.
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { euro, GRATIS_VERKAEUFERINNEN_PRO_WOCHE, PREMIUM_EURO } from '../preise';
import { farben, schrift } from '../theme';

export type PremiumGrund = 'nachricht' | 'anprobe' | 'info';

function datum(ms: number) {
  return new Date(ms).toLocaleDateString('de-AT', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function PremiumFenster({ sichtbar, schliessen, grund = 'info' }: { sichtbar: boolean; schliessen: () => void; grund?: PremiumGrund }) {
  const { premium, premiumFreischalten, naechsteGratisAnfrage } = useAppZustand();

  const einleitung =
    grund === 'nachricht'
      ? `Kostenlos kannst du pro Woche ${GRATIS_VERKAEUFERINNEN_PRO_WOCHE === 1 ? 'eine Verkäuferin' : `${GRATIS_VERKAEUFERINNEN_PRO_WOCHE} Verkäuferinnen`} anschreiben, so oft du möchtest.` +
        (naechsteGratisAnfrage ? ` Eine weitere Verkäuferin kannst du ab ${datum(naechsteGratisAnfrage)} wieder kostenlos anschreiben.` : '')
      : grund === 'anprobe'
        ? 'Die virtuelle Anprobe ist Teil von Premium.'
        : 'Stöbern bleibt immer kostenlos. Mit Premium holst du noch mehr aus deiner Suche heraus.';

  return (
    <Modal visible={sichtbar} transparent animationType="slide" onRequestClose={schliessen}>
      <View style={styles.hintergrund}>
        <View style={styles.karte}>
          <Text style={styles.oben}>HAPPILY RELOVED</Text>
          <Text style={styles.titel}>Premium</Text>
          <Text style={styles.text}>{einleitung}</Text>

          {/* Virtuelle Anprobe bewusst groß und hervorgehoben */}
          <View style={styles.highlight}>
            <Text style={styles.highlightIcon}>✨</Text>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.highlightTitel}>Virtuelle Anprobe</Text>
              <Text style={styles.highlightText}>Probiere Brautkleider, Schuhe, Schleier und Schmuck auf einem Foto von dir an, bevor du sie anprobieren fährst.</Text>
            </View>
          </View>
          <View style={styles.punkt}>
            <Text style={styles.punktIcon}>💬</Text>
            <Text style={styles.punktText}>So viele Verkäuferinnen anschreiben, wie du möchtest, Preise vorschlagen und reservieren</Text>
          </View>

          {premium ? (
            <Text style={styles.aktiv}>Premium ist bei dir aktiv ✓</Text>
          ) : (
            <>
              <Pressable
                style={styles.knopf}
                onPress={() => {
                  premiumFreischalten();
                  schliessen();
                }}
              >
                <Text style={styles.knopfText}>Für einmalig {euro(PREMIUM_EURO)} freischalten</Text>
              </Pressable>
              <Text style={styles.klein}>Kein Abo, du zahlst nur einmal. Im Prototyp ohne Bezahlung.</Text>
            </>
          )}
          <Pressable onPress={schliessen} style={styles.spaeter}>
            <Text style={styles.spaeterText}>{premium ? 'Schließen' : 'Vielleicht später'}</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  hintergrund: { flex: 1, backgroundColor: 'rgba(30,20,24,0.45)', justifyContent: 'flex-end' },
  karte: { backgroundColor: farben.weiss, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 24, paddingBottom: 36, gap: 12 },
  oben: { fontFamily: schrift.textMittel, fontSize: 11, letterSpacing: 2.5, color: farben.gold, textAlign: 'center' },
  titel: { fontFamily: schrift.titel, fontSize: 32, color: farben.bordeaux, textAlign: 'center', marginTop: -4 },
  text: { fontFamily: schrift.text, fontSize: 15, lineHeight: 21, color: farben.text, textAlign: 'center' },
  highlight: {
    flexDirection: 'row', gap: 12, alignItems: 'center', padding: 16, borderRadius: 18,
    backgroundColor: farben.bordeauxHell, borderWidth: 1.5, borderColor: farben.gold,
  },
  highlightIcon: { fontSize: 30 },
  highlightTitel: { fontFamily: schrift.titel, fontSize: 22, color: farben.bordeaux },
  highlightText: { fontFamily: schrift.text, fontSize: 14, lineHeight: 20, color: farben.text },
  punkt: { flexDirection: 'row', gap: 12, alignItems: 'center', paddingHorizontal: 16 },
  punktIcon: { fontSize: 20 },
  punktText: { flex: 1, fontFamily: schrift.text, fontSize: 14, lineHeight: 20, color: farben.text },
  knopf: { height: 54, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  knopfText: { color: farben.weiss, fontSize: 16, fontFamily: schrift.textMittel },
  klein: { fontFamily: schrift.text, fontSize: 12, color: farben.grau, textAlign: 'center' },
  aktiv: { fontFamily: schrift.textMittel, fontSize: 15, color: farben.salbeiText, textAlign: 'center', padding: 8 },
  spaeter: { alignItems: 'center', padding: 6 },
  spaeterText: { fontFamily: schrift.text, fontSize: 14, color: farben.grau },
});
