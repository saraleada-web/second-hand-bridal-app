// Premium für Käuferinnen als Pop-up: zwei Reiter "Free" und "Premium", darunter abgehakt (✓) oder
// nicht (✕), was jeweils dabei ist. Premium kostet einmalig 1,99 € (kein Abo).
// Erscheint z. B., sobald eine Käuferin eine zweite Verkäuferin in derselben Woche anschreiben möchte.
// Im Prototyp wird Premium sofort ohne Bezahlung freigeschaltet. Die echte Bezahlung kommt später
// als In-App-Kauf über den App Store / Google Play.
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { ANPROBEN_PRO_TAG, euro, PREMIUM_EURO } from '../preise';
import { farben, schrift } from '../theme';

export type PremiumGrund = 'nachricht' | 'anprobe' | 'info';
type Plan = 'free' | 'premium';

// Was ist in welchem Plan dabei? hervorheben = besonders betonen (virtuelle Anprobe)
const LEISTUNGEN: { text: string; free: boolean; premium: boolean; hervorheben?: boolean }[] = [
  { text: 'Stöbern, filtern und favorisieren', free: true, premium: true },
  { text: 'Ordner und engere Auswahl mit deinen Bridesmaids teilen', free: true, premium: true },
  { text: '1 Verkäuferin pro Woche anschreiben', free: true, premium: true },
  { text: 'Unendlich viele Nachrichten an Verkäuferinnen', free: false, premium: true },
  { text: `Virtuelle Anprobe (bis zu ${ANPROBEN_PRO_TAG} pro Tag)`, free: false, premium: true, hervorheben: true },
];

const UEBERSCHRIFT: Record<PremiumGrund, string> = {
  nachricht: 'Du möchtest noch eine Verkäuferin anschreiben?',
  anprobe: 'Die virtuelle Anprobe gibt es mit Premium',
  info: 'Free oder Premium',
};

export function PremiumFenster({ sichtbar, schliessen, grund = 'info' }: { sichtbar: boolean; schliessen: () => void; grund?: PremiumGrund }) {
  const { premium, premiumFreischalten } = useAppZustand();
  const [plan, setPlan] = useState<Plan>('premium');

  useEffect(() => {
    if (sichtbar) setPlan('premium');
  }, [sichtbar]);

  return (
    <Modal visible={sichtbar} transparent animationType="slide" onRequestClose={schliessen}>
      <View style={styles.hintergrund}>
        <View style={styles.karte}>
          <Text style={styles.titel}>{UEBERSCHRIFT[grund]}</Text>

          {/* Zwei Reiter */}
          <View style={styles.reiter}>
            {(['free', 'premium'] as Plan[]).map((p) => (
              <Pressable key={p} style={[styles.reiterKnopf, plan === p && styles.reiterAktiv]} onPress={() => setPlan(p)}>
                <Text style={[styles.reiterText, plan === p && styles.reiterTextAktiv]}>{p === 'free' ? 'Free' : '✨ Premium'}</Text>
              </Pressable>
            ))}
          </View>

          {/* Preis des gewählten Plans */}
          <View style={styles.preisZeile}>
            <Text style={styles.preis}>{plan === 'free' ? '0 €' : euro(PREMIUM_EURO)}</Text>
            <Text style={styles.preisInfo}>{plan === 'free' ? 'für immer kostenlos' : 'einmalig, kein Abo'}</Text>
          </View>

          {/* Abgehakt oder nicht */}
          <View style={[styles.liste, plan === 'premium' && styles.listePremium]}>
            {LEISTUNGEN.map((l) => {
              const dabei = plan === 'free' ? l.free : l.premium;
              const betont = plan === 'premium' && l.hervorheben;
              return (
                <View key={l.text} style={[styles.zeile, betont && styles.zeileBetont]}>
                  <View style={[styles.haken, dabei ? styles.hakenJa : styles.hakenNein]}>
                    <Text style={[styles.hakenText, !dabei && { color: farben.grau }]}>{dabei ? '✓' : '✕'}</Text>
                  </View>
                  <Text style={[styles.zeileText, !dabei && styles.zeileTextAus, betont && styles.zeileTextBetont]}>
                    {l.text}
                    {betont ? '  ✨' : ''}
                  </Text>
                </View>
              );
            })}
          </View>

          {premium ? (
            <Text style={styles.aktiv}>Premium ist bei dir aktiv ✓</Text>
          ) : plan === 'premium' ? (
            <Pressable
              style={styles.knopf}
              onPress={() => {
                premiumFreischalten();
                schliessen();
              }}
            >
              <Text style={styles.knopfText}>Premium für {euro(PREMIUM_EURO)} freischalten</Text>
            </Pressable>
          ) : (
            <Text style={styles.aktuell}>Dein aktueller Plan</Text>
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
  karte: { backgroundColor: farben.weiss, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 22, paddingBottom: 34, gap: 14 },
  titel: { fontFamily: schrift.titel, fontSize: 26, lineHeight: 31, color: farben.bordeaux, textAlign: 'center' },
  reiter: { flexDirection: 'row', backgroundColor: farben.flaeche, borderRadius: 14, padding: 4 },
  reiterKnopf: { flex: 1, height: 42, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  reiterAktiv: { backgroundColor: farben.weiss, shadowColor: '#1E1418', shadowOpacity: 0.08, shadowRadius: 6, shadowOffset: { width: 0, height: 2 } },
  reiterText: { fontFamily: schrift.textMittel, fontSize: 15, color: farben.grau },
  reiterTextAktiv: { color: farben.bordeaux },
  preisZeile: { flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 8 },
  preis: { fontFamily: schrift.titel, fontSize: 34, color: farben.text },
  preisInfo: { fontFamily: schrift.text, fontSize: 14, color: farben.grau },
  liste: { borderRadius: 18, borderWidth: 1, borderColor: farben.linie, padding: 8, gap: 2 },
  listePremium: { borderColor: farben.gold, borderWidth: 1.5 },
  zeile: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 9, paddingHorizontal: 8, borderRadius: 12 },
  zeileBetont: { backgroundColor: farben.bordeauxHell },
  haken: { width: 24, height: 24, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  hakenJa: { backgroundColor: farben.bordeaux },
  hakenNein: { backgroundColor: farben.flaeche },
  hakenText: { color: farben.weiss, fontSize: 13, fontFamily: schrift.textMittel },
  zeileText: { flex: 1, fontFamily: schrift.text, fontSize: 15, lineHeight: 20, color: farben.text },
  zeileTextAus: { color: farben.grau, textDecorationLine: 'line-through' },
  zeileTextBetont: { fontFamily: schrift.textMittel, color: farben.bordeaux },
  knopf: { height: 54, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontFamily: schrift.textMittel },
  aktuell: { fontFamily: schrift.textMittel, fontSize: 15, color: farben.grau, textAlign: 'center', padding: 14 },
  aktiv: { fontFamily: schrift.textMittel, fontSize: 15, color: farben.salbeiText, textAlign: 'center', padding: 8 },
  spaeter: { alignItems: 'center', padding: 4 },
  spaeterText: { fontFamily: schrift.text, fontSize: 14, color: farben.grau },
});
