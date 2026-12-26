// Eigene Anzeige bearbeiten: dasselbe Formular wie beim Einstellen, mit allen Angaben vorausgefüllt.
import { useLocalSearchParams } from 'expo-router';
import { AnzeigeFormular } from '../(tabs)/verkaufen';

export default function AnzeigeBearbeiten() {
  const { id } = useLocalSearchParams<{ id: string }>();
  return <AnzeigeFormular bearbeitenId={id} />;
}
