// Profilbild: aus der Galerie wählen (nach einmaliger Zustimmung), klein rechnen, hochladen, im Profil eintragen.
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import { Alert, Linking } from 'react-native';
import { supabase } from './supabase';

const BUCKET = 'profilbilder';

/**
 * Fragt (nur beim ersten Mal) um Zugriff auf die Fotos und öffnet dann die Galerie.
 * Gibt die Adresse des gewählten Fotos zurück oder null.
 */
export async function profilbildAusGalerie(): Promise<string | null> {
  const erlaubnis = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (!erlaubnis.granted) {
    Alert.alert(
      'Kein Zugriff auf deine Fotos',
      'Damit du ein Profilbild wählen kannst, erlaube den Zugriff auf deine Fotos in den Einstellungen.',
      [
        { text: 'Abbrechen', style: 'cancel' },
        { text: 'Einstellungen', onPress: () => Linking.openSettings() },
      ],
    );
    return null;
  }
  const ergebnis = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.9,
  });
  if (ergebnis.canceled || !ergebnis.assets[0]) return null;
  return ergebnis.assets[0].uri;
}

/** Alle bisherigen Profilbilder der Nutzerin aus dem Speicher löschen */
export async function profilbilderLoeschen(meineId: string): Promise<void> {
  const { data } = await supabase.storage.from(BUCKET).list(meineId);
  const pfade = (data ?? []).map((d) => `${meineId}/${d.name}`);
  if (pfade.length) await supabase.storage.from(BUCKET).remove(pfade);
}

/**
 * Foto quadratisch und klein (400 px) hochladen, alte Bilder löschen und die neue Adresse im Profil speichern.
 * Gibt die neue Adresse zurück oder wirft einen Fehler.
 */
export async function profilbildHochladen(meineId: string, uri: string): Promise<string> {
  const bild = await ImageManipulator.manipulate(uri).resize({ width: 400, height: 400 }).renderAsync();
  const klein = await bild.saveAsync({ format: SaveFormat.JPEG, compress: 0.85 });
  const daten = await (await fetch(klein.uri)).arrayBuffer();

  // Neuer Dateiname bei jedem Wechsel, damit niemand ein altes, zwischengespeichertes Bild sieht
  const { data: alte } = await supabase.storage.from(BUCKET).list(meineId);
  const pfad = `${meineId}/profilbild-${Date.now()}.jpg`;
  const { error } = await supabase.storage.from(BUCKET).upload(pfad, daten, { contentType: 'image/jpeg', upsert: false });
  if (error) throw new Error(error.message);
  const url = supabase.storage.from(BUCKET).getPublicUrl(pfad).data.publicUrl;

  const { error: fehler } = await supabase.from('profile').update({ bild_url: url }).eq('id', meineId);
  if (fehler) throw new Error(fehler.message);

  const altePfade = (alte ?? []).map((d) => `${meineId}/${d.name}`).filter((p) => p !== pfad);
  if (altePfade.length) await supabase.storage.from(BUCKET).remove(altePfade);
  return url;
}

/** Profilbild entfernen: Datei löschen und Eintrag im Profil leeren */
export async function profilbildEntfernen(meineId: string): Promise<void> {
  await supabase.from('profile').update({ bild_url: null }).eq('id', meineId);
  await profilbilderLoeschen(meineId);
}
