// Nach der Begrüßung (nur mit Konto): optional ein Profilbild wählen. Überspringbar, später im Profil änderbar.
import { useState } from 'react';
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useKonto } from '../konto';
import { farben, schrift } from '../theme';
import { ProfilBild } from './ProfilBild';

export function ProfilbildFrage({ sichtbar, fertig }: { sichtbar: boolean; fertig: () => void }) {
  const { profil, profilbildWaehlen } = useKonto();
  const [laedt, setLaedt] = useState(false);

  async function waehlen() {
    setLaedt(true);
    const ok = await profilbildWaehlen();
    setLaedt(false);
    if (ok) fertig();
  }

  return (
    <Modal visible={sichtbar} transparent animationType="fade" onRequestClose={fertig}>
      <View style={styles.hintergrund}>
        <View style={styles.karte}>
          <View style={{ alignItems: 'center' }}>
            <ProfilBild url={profil?.bild_url} name={profil?.name ?? ''} groesse={96} buchstaben={1} />
          </View>
          <Text style={styles.titel}>Möchtest du ein Profilbild?</Text>
          <Text style={styles.text}>
            Mit Bild wirkst du für andere Bräute gleich viel persönlicher. Es ist freiwillig, und du kannst es jederzeit unter „Mein Profil“ ändern oder entfernen.
          </Text>
          <Text style={styles.klein}>
            Andere Nutzerinnen sehen dein Bild neben deinem Namen, zum Beispiel bei deinen Anzeigen und im Chat. Bitte nur ein Foto von dir selbst, ganz normal angezogen.
          </Text>
          <Pressable style={styles.knopf} onPress={waehlen} disabled={laedt}>
            {laedt ? <ActivityIndicator color={farben.weiss} /> : <Text style={styles.knopfText}>Foto aus der Galerie wählen</Text>}
          </Pressable>
          <Pressable onPress={fertig} disabled={laedt} style={{ alignItems: 'center', paddingVertical: 6 }}>
            <Text style={styles.spaeter}>Später</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  hintergrund: { flex: 1, backgroundColor: farben.weiss, alignItems: 'center', justifyContent: 'center', padding: 24 },
  karte: {
    width: '100%', maxWidth: 380, backgroundColor: farben.weiss, borderRadius: 22, padding: 22, gap: 12,
    borderWidth: 1, borderColor: farben.linie,
    shadowColor: '#1E1418', shadowOpacity: 0.08, shadowRadius: 18, shadowOffset: { width: 0, height: 6 },
  },
  titel: { fontFamily: schrift.titel, fontSize: 27, lineHeight: 32, color: farben.bordeaux, textAlign: 'center' },
  text: { fontSize: 15, lineHeight: 22, color: farben.text, textAlign: 'center', fontFamily: schrift.text },
  klein: { fontSize: 13, lineHeight: 18, color: farben.grau, textAlign: 'center', fontFamily: schrift.text },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  knopfText: { color: farben.weiss, fontSize: 16, fontFamily: schrift.textMittel },
  spaeter: { color: farben.bordeaux, fontSize: 15, fontFamily: schrift.textMittel },
});
