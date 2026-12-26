// Pakete für Käuferinnen als Pop-up: drei Reiter "Basis", "Premium" und "Gold", darunter abgehakt (✓) oder
// nicht (✕), was jeweils dabei ist. Premium und Gold kosten einmalig (kein Abo, siehe preise.ts).
// Erscheint z. B., sobald eine Käuferin in derselben Woche eine dritte Verkäuferin anschreiben möchte.
// Die echte Bezahlung kommt später als In-App-Kauf über den App Store / Google Play (siehe kaeufe.ts).
import { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { euro, GRATIS_VERKAEUFERINNEN_PRO_WOCHE, PAKETE, Plan } from '../preise';
import { farben, schrift } from '../theme';
import { AnprobenPakete } from './AnprobenPakete';
import { AnprobeVorschau, AnprobeVorschauLink } from './AnprobeVorschau';

export type PremiumGrund = 'nachricht' | 'anprobe' | 'info';

// Was ist in welchem Paket dabei? hervorheben = besonders betonen (virtuelle Anprobe)
const LEISTUNGEN: { text: (p: Plan) => string; dabei: (p: Plan) => boolean; hervorheben?: boolean }[] = [
  { text: () => 'Stöbern, filtern und favorisieren', dabei: () => true },
  { text: () => 'Mappen und engere Auswahl mit deinen Brautjungfern teilen', dabei: () => true },
  {
    text: (p) => (p === 'basis' ? `${GRATIS_VERKAEUFERINNEN_PRO_WOCHE} Verkäuferinnen pro Woche anschreiben` : 'So viele Verkäuferinnen anschreiben, wie du möchtest'),
    dabei: () => true,
  },
  {
    text: (p) => (p === 'basis' ? 'Virtuelle Anprobe' : `${PAKETE[p].anproben} virtuelle Anproben inklusive`),
    dabei: (p) => p !== 'basis',
    hervorheben: true,
  },
];

const UEBERSCHRIFT: Record<PremiumGrund, string> = {
  nachricht: 'Du möchtest noch eine Verkäuferin anschreiben?',
  anprobe: 'Sieh dich schon im Traumkleid',
  info: 'Unsere Pakete',
};

const REITER: Record<Plan, string> = { basis: 'Basis', premium: '✨ Premium', gold: '👑 Gold' };

export function PremiumFenster({ sichtbar, schliessen, grund = 'info' }: { sichtbar: boolean; schliessen: () => void; grund?: PremiumGrund }) {
  const { plan: meinPlan, planKaufen } = useAppZustand();
  const [plan, setPlan] = useState<Plan>('premium');
  const [kauft, setKauft] = useState(false);
  const [paketeOffen, setPaketeOffen] = useState(false);
  const [vorschauOffen, setVorschauOffen] = useState(false);

  useEffect(() => {
    if (sichtbar) setPlan(meinPlan === 'basis' ? 'premium' : meinPlan);
  }, [sichtbar, meinPlan]);

  const habeIch = meinPlan === plan || (meinPlan === 'gold' && plan === 'premium');

  return (
    <Modal visible={sichtbar} transparent animationType="slide" onRequestClose={schliessen}>
      <View style={styles.hintergrund}>
        <View style={styles.karte}>
          <Text style={styles.titel}>{UEBERSCHRIFT[grund]}</Text>

          {/* Drei Reiter */}
          <View style={styles.reiter}>
            {(['basis', 'premium', 'gold'] as Plan[]).map((p) => (
              <Pressable key={p} style={[styles.reiterKnopf, plan === p && styles.reiterAktiv]} onPress={() => setPlan(p)}>
                <Text style={[styles.reiterText, plan === p && styles.reiterTextAktiv]}>{REITER[p]}</Text>
              </Pressable>
            ))}
          </View>

          {/* Preis des gewählten Pakets */}
          <View style={styles.preisZeile}>
            <Text style={styles.preis}>{plan === 'basis' ? '0 €' : euro(PAKETE[plan].euro)}</Text>
            <Text style={styles.preisInfo}>{plan === 'basis' ? 'für immer kostenlos' : 'einmalig, kein Abo'}</Text>
          </View>

          {/* Abgehakt oder nicht */}
          <View style={[styles.liste, plan !== 'basis' && styles.listePremium]}>
            {LEISTUNGEN.map((l, i) => {
              const dabei = l.dabei(plan);
              const betont = plan !== 'basis' && l.hervorheben;
              return (
                <View key={i} style={[styles.zeile, betont && styles.zeileBetont]}>
                  <View style={[styles.haken, dabei ? styles.hakenJa : styles.hakenNein]}>
                    <Text style={[styles.hakenText, !dabei && { color: farben.grau }]}>{dabei ? '✓' : '✕'}</Text>
                  </View>
                  <Text style={[styles.zeileText, !dabei && styles.zeileTextAus, betont && styles.zeileTextBetont]}>
                    {l.text(plan)}
                    {betont ? '  ✨' : ''}
                  </Text>
                </View>
              );
            })}
          </View>
          <AnprobeVorschauLink onPress={() => setVorschauOffen(true)} />
          <Text style={styles.kleingedruckt}>Einmal zahlen, kein Abo. Weitere Anproben kannst du jederzeit als Paket dazuholen.</Text>

          {plan === 'basis' ? (
            <Text style={styles.aktuell}>{meinPlan === 'basis' ? 'Dein aktuelles Paket' : 'Immer kostenlos dabei'}</Text>
          ) : habeIch ? (
            <>
              <Text style={styles.aktiv}>{PAKETE[meinPlan === 'basis' ? plan : meinPlan].name} ist bei dir aktiv ✓</Text>
              <Pressable style={[styles.knopf, styles.knopfHell]} onPress={() => setPaketeOffen(true)}>
                <Text style={[styles.knopfText, { color: farben.bordeaux }]}>Weitere Anproben holen</Text>
              </Pressable>
            </>
          ) : (
            <Pressable
              style={styles.knopf}
              disabled={kauft}
              onPress={async () => {
                setKauft(true);
                const ok = await planKaufen(plan);
                setKauft(false);
                if (ok) schliessen();
              }}
            >
              <Text style={styles.knopfText}>
                {meinPlan === 'premium' ? `Auf Gold upgraden für ${euro(PAKETE.gold.euro)}` : `${PAKETE[plan].name} für ${euro(PAKETE[plan].euro)} holen`}
              </Text>
            </Pressable>
          )}
          <Pressable onPress={schliessen} style={styles.spaeter}>
            <Text style={styles.spaeterText}>{meinPlan !== 'basis' ? 'Schließen' : 'Vielleicht später'}</Text>
          </Pressable>
        </View>
      </View>
      <AnprobenPakete sichtbar={paketeOffen} schliessen={() => setPaketeOffen(false)} />
      <AnprobeVorschau sichtbar={vorschauOffen} schliessen={() => setVorschauOffen(false)} zurueckText="Zurück zu den Paketen" />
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
  reiterText: { fontFamily: schrift.textMittel, fontSize: 14, color: farben.grau },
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
  knopfHell: { backgroundColor: farben.bordeauxHell },
  kleingedruckt: { fontFamily: schrift.text, fontSize: 12, color: farben.grau, textAlign: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontFamily: schrift.textMittel },
  aktuell: { fontFamily: schrift.textMittel, fontSize: 15, color: farben.grau, textAlign: 'center', padding: 14 },
  aktiv: { fontFamily: schrift.textMittel, fontSize: 15, color: farben.salbeiText, textAlign: 'center', padding: 8 },
  spaeter: { alignItems: 'center', padding: 4 },
  spaeterText: { fontFamily: schrift.text, fontSize: 14, color: farben.grau },
});
