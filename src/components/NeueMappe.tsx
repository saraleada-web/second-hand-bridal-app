// Fenster "Neue Mappe": Name, Inhalt (Artikel oder Dienstleister) und ob Freundinnen mit befüllen dürfen.
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { MappenInhalt, useAppZustand } from '../appZustand';
import { farben, schrift } from '../theme';
import { Chip } from './Chip';

export function NeueMappe({ sichtbar, schliessen }: { sichtbar: boolean; schliessen: (neueId?: string) => void }) {
  const { mappeAnlegen } = useAppZustand();
  const [name, setName] = useState('');
  const [inhalt, setInhalt] = useState<MappenInhalt>('artikel');
  const [gemeinsam, setGemeinsam] = useState(false);

  const anlegen = () => {
    if (!name.trim()) return;
    const id = mappeAnlegen(name.trim(), gemeinsam, inhalt);
    setName('');
    setGemeinsam(false);
    schliessen(id);
  };

  return (
    <Modal visible={sichtbar} transparent animationType="slide" onRequestClose={() => schliessen()}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.hintergrund}>
        <Pressable style={{ flex: 1 }} onPress={() => schliessen()} />
        <View style={styles.fenster}>
          <Text style={styles.titel}>Neue Mappe</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Name der Mappe"
            placeholderTextColor={farben.grau}
            style={styles.eingabe}
            autoFocus
          />
          <Text style={styles.klein}>Was möchtest du darin sammeln?</Text>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Chip text="Artikel" aktiv={inhalt === 'artikel'} onPress={() => setInhalt('artikel')} />
            <Chip text="Dienstleister" aktiv={inhalt === 'dienstleister'} onPress={() => setInhalt('dienstleister')} />
          </View>
          <View style={styles.schalterZeile}>
            <Text style={[styles.text, { flex: 1 }]}>Gemeinsam mit Freundinnen befüllen</Text>
            <Switch value={gemeinsam} onValueChange={setGemeinsam} trackColor={{ true: farben.bordeaux }} />
          </View>
          <Pressable style={[styles.knopf, !name.trim() && { opacity: 0.4 }]} onPress={anlegen} disabled={!name.trim()}>
            <Text style={styles.knopfText}>Mappe anlegen</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  hintergrund: { flex: 1, backgroundColor: 'rgba(30,20,24,0.35)' },
  fenster: { backgroundColor: farben.weiss, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, gap: 12 },
  titel: { fontFamily: schrift.titel, fontSize: 24, color: farben.text },
  eingabe: { height: 46, borderRadius: 12, borderWidth: 1, borderColor: farben.linie, paddingHorizontal: 12, fontSize: 15, color: farben.text },
  klein: { fontSize: 13, color: farben.grau },
  text: { fontSize: 14, color: farben.text },
  schalterZeile: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  knopf: { height: 48, borderRadius: 12, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 15, fontWeight: '600' },
});
