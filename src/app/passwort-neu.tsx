// Ziel des Links aus der "Passwort vergessen"-Mail. Das Formular selbst zeigt _layout.tsx (PasswortNeu),
// diese Seite leitet nur zur Startseite weiter, damit Expo Router die Adresse kennt.
import { Redirect } from 'expo-router';

export default function PasswortNeuWeiterleitung() {
  return <Redirect href="/" />;
}
