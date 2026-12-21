// Anmelden oder Registrieren (mit E-Mail und Passwort), direkt nach dem Logo.
import { useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useKonto } from '../konto';
import { farben, schrift } from '../theme';
import { LogoZeichen } from './Logo';

export function Anmeldung() {
  const { anmelden, registrieren, setGast, passwortVergessen, passwortNeuSetzen } = useKonto();
  const [modus, setModus] = useState<'registrieren' | 'anmelden' | 'vergessen' | 'code'>('registrieren');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [passwort, setPasswort] = useState('');
  const [fehler, setFehler] = useState<string | null>(null);
  const [hinweis, setHinweis] = useState<string | null>(null);
  const [laeuft, setLaeuft] = useState(false);

  const neu = modus === 'registrieren';

  // Passwort vergessen: 1. Code per E-Mail anfordern, 2. Code + neues Passwort eingeben
  const codeAnfordern = async () => {
    setFehler(null);
    setHinweis(null);
    if (!email.includes('@')) return setFehler('Bitte gib deine E-Mail-Adresse ein.');
    setLaeuft(true);
    const f = await passwortVergessen(email);
    setLaeuft(false);
    if (f) return setFehler(f);
    setModus('code');
    setHinweis('Wir haben dir eine E-Mail mit einem Code geschickt. Gib ihn hier ein und wähle ein neues Passwort.');
  };
  const neuesPasswortSetzen = async () => {
    setFehler(null);
    if (code.trim().length < 6) return setFehler('Bitte gib den Code aus der E-Mail ein.');
    if (passwort.length < 8) return setFehler('Das neue Passwort braucht mindestens 8 Zeichen.');
    setLaeuft(true);
    const f = await passwortNeuSetzen(email, code, passwort);
    setLaeuft(false);
    if (f) setFehler(f);
  };

  if (modus === 'vergessen' || modus === 'code') {
    const schritt2 = modus === 'code';
    return (
      <SafeAreaView style={styles.seite}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
          <ScrollView contentContainerStyle={styles.inhalt} keyboardShouldPersistTaps="handled">
            <LogoZeichen groesse={58} />
            <Text style={styles.titel}>Passwort vergessen?</Text>
            <Text style={styles.untertitel}>
              {schritt2 ? 'Gib den Code aus der E-Mail und dein neues Passwort ein.' : 'Kein Problem. Gib deine E-Mail-Adresse ein, wir schicken dir einen Code.'}
            </Text>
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
              editable={!schritt2}
            />
            {schritt2 && (
              <>
                <TextInput
                  style={styles.feld}
                  placeholder="Code aus der E-Mail"
                  placeholderTextColor={farben.grau}
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  autoComplete="one-time-code"
                  textContentType="oneTimeCode"
                />
                <TextInput
                  style={styles.feld}
                  placeholder="Neues Passwort (mindestens 8 Zeichen)"
                  placeholderTextColor={farben.grau}
                  value={passwort}
                  onChangeText={setPasswort}
                  secureTextEntry
                  autoComplete="new-password"
                  textContentType="newPassword"
                />
              </>
            )}
            {fehler && <Text style={styles.fehler}>{fehler}</Text>}
            {hinweis && <Text style={styles.hinweis}>{hinweis}</Text>}
            <Pressable style={[styles.knopf, laeuft && { opacity: 0.7 }]} onPress={schritt2 ? neuesPasswortSetzen : codeAnfordern} disabled={laeuft}>
              {laeuft ? <ActivityIndicator color={farben.weiss} /> : <Text style={styles.knopfText}>{schritt2 ? 'Passwort speichern' : 'Code schicken'}</Text>}
            </Pressable>
            {schritt2 && (
              <Pressable onPress={codeAnfordern} style={styles.wechsel}>
                <Text style={styles.wechselText}>Keine E-Mail bekommen? <Text style={styles.link}>Neuen Code schicken</Text></Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => {
                setModus('anmelden');
                setFehler(null);
                setHinweis(null);
                setCode('');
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
          <LogoZeichen groesse={58} />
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.weiss },
  inhalt: { flexGrow: 1, justifyContent: 'center', padding: 24, gap: 12, alignItems: 'stretch' },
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
  trenner: { height: 1, backgroundColor: farben.linie, marginVertical: 6 },
  gast: { fontSize: 14, color: farben.grau, fontFamily: schrift.text, textDecorationLine: 'underline' },
});
