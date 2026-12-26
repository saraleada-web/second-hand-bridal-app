// Rundes Profilbild: Foto, wenn eines gewählt ist, sonst die Anfangsbuchstaben auf Salbeigrün.
import { Image, StyleSheet, Text, View } from 'react-native';
import { farben } from '../theme';

type Props = { url?: string | null; name: string; groesse?: number; buchstaben?: 1 | 2 };

export function ProfilBild({ url, name, groesse = 48, buchstaben = 2 }: Props) {
  const rund = { width: groesse, height: groesse, borderRadius: groesse / 2 };
  if (url) return <Image source={{ uri: url }} style={[rund, { backgroundColor: farben.linie }]} />;
  const kurz = (name || 'Ich').slice(0, buchstaben).toUpperCase();
  return (
    <View style={[styles.leer, rund]}>
      <Text style={[styles.text, { fontSize: Math.round(groesse * 0.32) }]}>{kurz}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  leer: { backgroundColor: farben.salbei, alignItems: 'center', justifyContent: 'center' },
  text: { color: farben.weiss, fontWeight: '600' },
});
