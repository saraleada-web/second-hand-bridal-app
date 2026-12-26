// Anmelden oder Registrieren (mit E-Mail und Passwort), direkt nach dem Logo.
import * as AppleAuthentication from 'expo-apple-authentication';
import { useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { appleVerfuegbar } from '../appleAnmeldung';
import { useKonto } from '../konto';
import { farben, schrift } from '../theme';
import { LogoZeichen } from './Logo';
import { AGB, DATENSCHUTZ } from '../rechtliches';
import { Rechtstext } from './Rechtstext';

export function Anmeldung() {
  const { anmelden, registrieren, setGast, passwortVergessen, appleAnmelden } = useKonto();
  const [apple, setApple] = useState(false);
  useEffect(() => {
    appleVerfuegbar().then(setApple);
  }, []);

  async function mitApple() {
    setFehler(null);
    setHinweis(null);
    const f = await appleAnmelden();
    if (f && f !== 'abgebrochen') setFehler(f);
  }
  const [modus, setModus] = useState<'registrieren' | 'anmelden' | 'vergessen'>('registrieren');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [passwort, setPasswort] = useState('');
  const [fehler, setFehler] = useState<string | null>(null);
  const [hinweis, setHinweis] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);

  const neu = modus === 'registrieren';
  const [rechtstext, setRechtstext] = useState<'agb' | 'datenschutz' | null>(null);

  // Passwort vergessen: E-Mail mit Link anfordern. Der Link öffnet die App, dort wählt man ein neues Passwort.
  const linkAnfordern = async () => {
    setFehler(null);
    setHinweis(null);
    if (!email.includes('@')) return setFehler('Bitte gib deine E-Mail-Adresse ein.');
    setLaeuft(true);
    const f = await passwortVergessen(email);
    setLaeuft(false);
    if (f) return setFehler(f);
    setHinweis('Wir haben dir eine E-Mail geschickt. Öffne sie auf diesem Handy und tippe auf den Link darin. Danach wählst du hier dein neues Passwort.');
  };

  if (modus === 'vergessen') {
    return (
      <SafeAreaView style={styles.seite}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.inhalt} keyboardShouldPersistTaps="handled">
            <View style={styles.logoMitte}><LogoZeichen groesse={58} /></View>
            <Text style={styles.titel}>Passwort vergessen?</Text>
            <Text style={styles.untertitel}>Kein Problem. Gib deine E-Mail-Adresse ein, wir schicken dir einen Link für ein neues Passwort.</Text>
            <TextInput
              style={styles.feld}
              placeholder="E-Mail-Adresse"
              placeholderTextColor={farben.grau}
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              autoComplete="email"
              textContentType="emailAddress"
            />
            {fehler && <Text style={styles.fehler}>{fehler}</Text>}
            {hinweis && <Text style={styles.hinweis}>{hinweis}</Text>}
            <Pressable style={[styles.knopf, laeuft && { opacity: 0.7 }]} onPress={linkAnfordern} disabled={laeuft}>
              {laeuft ? <ActivityIndicator color={farben.weiss} /> : <Text style={styles.knopfText}>{hinweis ? 'Link noch einmal schicken' : 'Link schicken'}</Text>}
            </Pressable>
            <Pressable
              onPress={() => {
                setModus('anmelden');
                setFehler(null);
                setHinweis(null);
              }}
              style={styles.wechsel}
            >
              <Text style={styles.link}>Zurück zur Anmeldung</Text>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  const absenden = async () => {
    setFehler(null);
    setHinweis(null);
    if (neu && !name.trim()) return setFehler('Bitte gib deinen Vornamen ein.');
    if (!email.includes('@')) return setFehler('Bitte gib deine E-Mail-Adresse ein.');
    if (passwort.length < 8) return setFehler('Das Passwort braucht mindestens 8 Zeichen.');
    setLaeuft(true);
    if (neu) {
      const { fehler: f, bestaetigen } = await registrieren(name, email, passwort);
      setLaeuft(false);
      if (f) return setFehler(f);
      if (bestaetigen) {
        setModus('anmelden');
        setHinweis('Fast geschafft! Wir haben dir eine E-Mail geschickt. Tippe auf den Link darin und melde dich danach hier an.');
      }
    } else {
      const f = await anmelden(email, passwort);
      setLaeuft(false);
      if (f) setFehler(f);
    }
  };

  return (
    <SafeAreaView style={styles.seite}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.inhalt} keyboardShouldPersistTaps="handled">
          <View style={styles.logoMitte}><LogoZeichen groesse={58} /></View>
          {neu ? (
            <Text style={styles.titel}>
              Willkommen bei{'\n'}
              <Text style={styles.markenname}>Happily{'\u00A0'}Reloved</Text>
            </Text>
          ) : (
            <Text style={styles.titel}>Schön, dich wiederzusehen</Text>
          )}
          <Text style={styles.untertitel}>
            {neu ? 'Lege ein kostenloses Konto an, um Second-Hand-Brautmode zu finden oder zu verkaufen.' : 'Melde dich mit deiner E-Mail-Adresse an.'}
          </Text>

          {neu && (
            <TextInput
              style={styles.feld}
              placeholder="Vorname"
              placeholderTextColor={farben.grau}
              value={name}
              onChangeText={setName}
              autoComplete="given-name"
              textContentType="givenName"
            />
          )}
          <TextInput
            style={styles.feld}
            placeholder="E-Mail-Adresse"
            placeholderTextColor={farben.grau}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            autoComplete="email"
            textContentType="emailAddress"
          />
          <TextInput
            style={styles.feld}
            placeholder={neu ? 'Passwort (mindestens 8 Zeichen)' : 'Passwort'}
            placeholderTextColor={farben.grau}
            value={passwort}
            onChangeText={setPasswort}
            secureTextEntry
            autoComplete={neu ? 'new-password' : 'current-password'}
            textContentType={neu ? 'newPassword' : 'password'}
            onSubmitEditing={absenden}
          />

          {!neu && (
            <Pressable
              onPress={() => {
                setModus('vergessen');
                setFehler(null);
                setHinweis(null);
                setPasswort('');
              }}
              style={{ alignSelf: 'flex-end', paddingVertical: 2 }}
            >
              <Text style={styles.link}>Passwort vergessen?</Text>
            </Pressable>
          )}

          {fehler && <Text style={styles.fehler}>{fehler}</Text>}
          {hinweis && <Text style={styles.hinweis}>{hinweis}</Text>}

          <Pressable style={[styles.knopf, laeuft && { opacity: 0.7 }]} onPress={absenden} disabled={laeuft}>
            {laeuft ? <ActivityIndicator color={farben.weiss} /> : <Text style={styles.knopfText}>{neu ? 'Konto erstellen' : 'Anmelden'}</Text>}
          </Pressable>

          {apple && (
            <>
              <View style={styles.oderZeile}>
                <View style={styles.oderLinie} />
                <Text style={styles.oderText}>oder</Text>
                <View style={styles.oderLinie} />
              </View>
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={neu ? AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP : AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                cornerRadius={14}
                style={{ height: 52 }}
                onPress={mitApple}
              />
            </>
          )}

          {neu && (
            <Text style={styles.rechtlich}>
              Mit „Konto erstellen“ oder der Anmeldung mit Apple akzeptierst du unsere{' '}
              <Text style={styles.link} onPress={() => setRechtstext('agb')}>Nutzungsbedingungen (AGB)</Text> und hast die{' '}
              <Text style={styles.link} onPress={() => setRechtstext('datenschutz')}>Datenschutzerklärung</Text> gelesen.
            </Text>
          )}

          <Pressable
            onPress={() => {
              setModus(neu ? 'anmelden' : 'registrieren');
              setFehler(null);
              setHinweis(null);
            }}
            style={styles.wechsel}
          >
            <Text style={styles.wechselText}>
              {neu ? 'Du hast schon ein Konto? ' : 'Noch kein Konto? '}
              <Text style={styles.link}>{neu ? 'Anmelden' : 'Registrieren'}</Text>
            </Text>
          </Pressable>

          <View style={styles.trenner} />
          <Pressable onPress={() => setGast(true)} style={styles.wechsel}>
            <Text style={styles.gast}>Erst einmal ohne Konto umsehen</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
      <Modal visible={!!rechtstext} animationType="slide" presentationStyle="pageSheet" onRequestClose={() => setRechtstext(null)}>
        <View style={{ flex: 1, backgroundColor: farben.hintergrund }}>
          <View style={styles.modalKopf}>
            <Text style={styles.modalTitel}>{rechtstext === 'agb' ? 'Nutzungsbedingungen (AGB)' : 'Datenschutz'}</Text>
            <Text style={styles.link} onPress={() => setRechtstext(null)}>Fertig</Text>
          </View>
          <Rechtstext abschnitte={rechtstext === 'agb' ? AGB : DATENSCHUTZ} />
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.weiss },
  inhalt: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 12, alignItems: 'stretch' },
  logoMitte: { alignItems: 'center' },
  titel: { fontFamily: schrift.titel, fontSize: 28, lineHeight: 34, color: farben.bordeaux, textAlign: 'center', marginTop: 6 },
  markenname: { fontFamily: schrift.titel },
  untertitel: { fontFamily: schrift.text, fontSize: 15, lineHeight: 21, color: farben.grau, textAlign: 'center', marginBottom: 8 },
  feld: {
    height: 52, borderRadius: 14, borderWidth: 1, borderColor: farben.linie, paddingHorizontal: 16,
    fontSize: 16, fontFamily: schrift.text, color: farben.text, backgroundColor: farben.hintergrund,
  },
  fehler: { color: farben.warnung, fontSize: 14, fontFamily: schrift.text, textAlign: 'center' },
  hinweis: { color: farben.salbeiText, backgroundColor: farben.salbeiHell, borderRadius: 12, padding: 12, fontSize: 14, lineHeight: 20, fontFamily: schrift.text },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center', marginTop: 4 },
  knopfText: { color: farben.weiss, fontSize: 16, fontFamily: schrift.textMittel },
  wechsel: { alignItems: 'center', padding: 6 },
  wechselText: { fontSize: 14, color: farben.grau, fontFamily: schrift.text },
  link: { color: farben.bordeaux, fontFamily: schrift.textMittel },
  rechtlich: { fontSize: 12, lineHeight: 17, color: farben.grau, textAlign: 'center', fontFamily: schrift.text },
  modalKopf: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, borderBottomWidth: 1, borderBottomColor: farben.linie },
  modalTitel: { fontFamily: schrift.titel, fontSize: 22, color: farben.text },
  oderZeile: { flexDirection: 'row', alignItems: 'center', gap: 10, marginVertical: 2 },
  oderLinie: { flex: 1, height: 1, backgroundColor: farben.linie },
  oderText: { fontSize: 13, color: farben.grau, fontFamily: schrift.text },
  trenner: { height: 1, backgroundColor: farben.linie, marginVertical: 6 },
  gast: { fontSize: 14, color: farben.grau, fontFamily: schrift.text, textDecorationLine: 'underline' },
});
