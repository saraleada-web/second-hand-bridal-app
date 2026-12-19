// Fenster "Zu Mappe hinzufügen": Artikel oder Dienstleister in eine oder mehrere Mappen legen oder eine neue Mappe anlegen.
// Es werden nur passende Mappen gezeigt (Artikel-Mappen bzw. Dienstleister-Mappen).
import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View } from 'react-native';
import { MappenInhalt, useAppZustand } from '../appZustand';
import { farben, schrift } from '../theme';

type Props = { artikelId: string; sichtbar: boolean; schliessen: () => void; inhalt?: MappenInhalt; titel?: string };

export function MappenAuswahl({ artikelId, sichtbar, schliessen, inhalt = 'artikel', titel }: Props) {
  const { favoriten, favoritUmschalten, favoritenDienstleister, dienstleisterFavoritUmschalten, mappen: alleMappen, mappenEintragUmschalten, mappeAnlegen } = useAppZustand();
  const mappen = alleMappen.filter((m) => m.inhalt === inhalt);
  const [neuerName, setNeuerName] = useState('');
  const [gemeinsam, setGemeinsam] = useState(false);

  const anlegen = () => {
    const name = neuerName.trim();
    if (!name) return;
    const id = mappeAnlegen(name, gemeinsam, inhalt);
    mappenEintragUmschalten(id, artikelId);
    setNeuerName('');
    setGemeinsam(false);
  };

  return (
    <Modal visible={sichtbar} transparent animationType="slide" onRequestClose={schliessen}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.hintergrund}>
        <Pressable style={{ flex: 1 }} onPress={schliessen} />
        <View style={styles.fenster}>
          <Text style={styles.titel}>Zu Mappe hinzufügen</Text>
          {titel && <Text style={styles.klein} numberOfLines={1}>{titel}</Text>}
          <ScrollView style={{ maxHeight: 280 }} contentContainerStyle={{ gap: 8 }}>
            {/* Favoriten (Herz) als erste Zeile */}
            {(() => {
              const herz = inhalt === 'artikel' ? favoriten.includes(artikelId) : favoritenDienstleister.includes(artikelId);
              return (
                <Pressable
                  style={[styles.zeile, herz && styles.zeileAktiv]}
                  onPress={() => (inhalt === 'artikel' ? favoritUmschalten(artikelId) : dienstleisterFavoritUmschalten(artikelId))}
                >
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{inhalt === 'artikel' ? 'Alle Favoriten' : 'Favorisierte Dienstleister'}</Text>
                    <Text style={styles.klein}>mit Herz gespeichert</Text>
                  </View>
                  <Text style={[styles.haken, herz && { color: farben.bordeaux }]}>{herz ? '♥' : '♡'}</Text>
                </Pressable>
              );
            })()}
            {mappen.map((m) => {
              const drin = m.eintraege.some((e) => e.artikelId === artikelId);
              return (
                <Pressable key={m.id} style={[styles.zeile, drin && styles.zeileAktiv]} onPress={() => mappenEintragUmschalten(m.id, artikelId)}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.name}>{m.name}</Text>
                    <Text style={styles.klein}>
                      {m.eintraege.length} {inhalt === 'artikel' ? 'Artikel' : m.eintraege.length === 1 ? 'Dienstleister' : 'Dienstleister'}
                      {m.art === 'gemeinsam' ? ' · gemeinsame Mappe' : ''}
                    </Text>
                  </View>
                  <Text style={[styles.haken, drin && { color: farben.bordeaux }]}>{drin ? '✓' : '+'}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          <View style={styles.neu}>
            <Text style={styles.klein}>Neue Mappe</Text>
            <TextInput
              value={neuerName}
              onChangeText={setNeuerName}
              placeholder={inhalt === 'artikel' ? 'z. B. Schuhe für die Feier' : 'z. B. Fotografen, die mir gefallen'}
              placeholderTextColor={farben.grau}
              style={styles.eingabe}
              returnKeyType="done"
              onSubmitEditing={anlegen}
            />
            <View style={styles.schalterZeile}>
              <Text style={[styles.text, { flex: 1 }]}>Gemeinsam mit Freundinnen befüllen</Text>
              <Switch value={gemeinsam} onValueChange={setGemeinsam} trackColor={{ true: farben.bordeaux }} />
            </View>
            <Pressable style={[styles.knopf, !neuerName.trim() && { opacity: 0.4 }]} onPress={anlegen} disabled={!neuerName.trim()}>
              <Text style={styles.knopfText}>Mappe anlegen</Text>
            </Pressable>
          </View>

          <Pressable onPress={schliessen} style={styles.fertig}>
            <Text style={styles.fertigText}>Fertig</Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  hintergrund: { flex: 1, backgroundColor: 'rgba(30,20,24,0.35)' },
  fenster: { backgroundColor: farben.weiss, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 20, paddingBottom: 36, gap: 14 },
  titel: { fontFamily: schrift.titel, fontSize: 24, color: farben.text },
  zeile: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14, borderWidth: 1, borderColor: farben.linie },
  zeileAktiv: { borderColor: farben.bordeaux, backgroundColor: farben.bordeauxHell },
  name: { fontSize: 15, fontWeight: '600', color: farben.text },
  klein: { fontSize: 12, color: farben.grau },
  text: { fontSize: 14, color: farben.text },
  haken: { fontSize: 22, color: farben.grau, width: 28, textAlign: 'center' },
  neu: { gap: 8, paddingTop: 4, borderTopWidth: 1, borderTopColor: farben.flaeche },
  eingabe: { height: 46, borderRadius: 12, borderWidth: 1, borderColor: farben.linie, paddingHorizontal: 12, fontSize: 15, color: farben.text },
  schalterZeile: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  knopf: { height: 46, borderRadius: 12, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 15, fontWeight: '600' },
  fertig: { alignItems: 'center', paddingVertical: 6 },
  fertigText: { color: farben.bordeaux, fontSize: 15, fontWeight: '600' },
});
