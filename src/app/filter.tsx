// Filter: Umkreis, Größe (mit Größensystem), Zustand und Preis.
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useAppZustand } from '../appZustand';
import { Chip } from '../components/Chip';
import { ZUSTAENDE } from '../daten';
import { DE_GROESSEN, GROESSENSYSTEME, inAllenSystemen, vonDE } from '../groessen';
import { farben } from '../theme';

const UMKREISE = [10, 25, 50, 100, 150];
const PREISE = [200, 500, 1000, 1500, 3000];

export default function FilterSeite() {
  const { filter, setFilter, resetFilter, gefilterteArtikel } = useAppZustand();

  return (
    <View style={styles.seite}>
      <ScrollView contentContainerStyle={styles.inhalt}>
        <Abschnitt titel="Umkreis" wert={`${filter.umkreisKm} km`}>
          {UMKREISE.map((km) => (
            <Chip key={km} text={`${km} km`} aktiv={filter.umkreisKm === km} onPress={() => setFilter({ umkreisKm: km })} />
          ))}
        </Abschnitt>

        <Abschnitt titel="Größensystem">
          {GROESSENSYSTEME.map((s) => (
            <Chip key={s} text={s} rund={false} aktiv={filter.groessenSystem === s} onPress={() => setFilter({ groessenSystem: s })} />
          ))}
        </Abschnitt>

        <Abschnitt titel="Größe">
          <Chip text="Alle" rund={false} aktiv={filter.deGroesse === null} onPress={() => setFilter({ deGroesse: null })} />
          {DE_GROESSEN.map((de) => (
            <Chip
              key={de}
              text={String(vonDE(de, filter.groessenSystem))}
              rund={false}
              aktiv={filter.deGroesse === de}
              onPress={() => setFilter({ deGroesse: de })}
            />
          ))}
        </Abschnitt>

        {filter.deGroesse !== null && (
          <View style={styles.umrechnung}>
            {inAllenSystemen(filter.deGroesse, 'DE').map(({ system, groesse }) => (
              <View key={system} style={[styles.umrechnungZelle, system === filter.groessenSystem && styles.umrechnungAktiv]}>
                <Text style={styles.klein}>{system}</Text>
                <Text style={styles.wert}>{groesse}</Text>
              </View>
            ))}
          </View>
        )}

        <Abschnitt titel="Zustand">
          {ZUSTAENDE.map((z) => {
            const aktiv = filter.zustaende.includes(z);
            return (
              <Chip
                key={z}
                text={z}
                aktiv={aktiv}
                onPress={() =>
                  setFilter({ zustaende: aktiv ? filter.zustaende.filter((x) => x !== z) : [...filter.zustaende, z] })
                }
              />
            );
          })}
        </Abschnitt>

        <Abschnitt titel="Preis bis">
          {PREISE.map((p) => (
            <Chip key={p} text={`${p} €`} aktiv={filter.maxPreis === p} onPress={() => setFilter({ maxPreis: p })} />
          ))}
        </Abschnitt>

        <Pressable onPress={resetFilter} style={styles.reset}>
          <Text style={styles.resetText}>Alle Filter zurücksetzen</Text>
        </Pressable>
      </ScrollView>

      <View style={styles.fuss}>
        <Pressable style={styles.knopf} onPress={() => router.back()}>
          <Text style={styles.knopfText}>{gefilterteArtikel.length} Artikel anzeigen</Text>
        </Pressable>
      </View>
    </View>
  );
}

function Abschnitt({ titel, wert, children }: { titel: string; wert?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={styles.titel}>{titel}</Text>
        {wert && <Text style={[styles.titel, { color: farben.bordeaux }]}>{wert}</Text>}
      </View>
      <View style={styles.chips}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: 20, gap: 24 },
  titel: { fontSize: 15, fontWeight: '600', color: farben.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  umrechnung: {
    flexDirection: 'row', backgroundColor: farben.weiss, borderRadius: 12, borderWidth: 1, borderColor: farben.linie,
    padding: 6, marginTop: -10,
  },
  umrechnungZelle: { flex: 1, alignItems: 'center', paddingVertical: 6, borderRadius: 8 },
  umrechnungAktiv: { backgroundColor: farben.bordeauxHell },
  klein: { fontSize: 11, color: farben.grau },
  wert: { fontSize: 17, fontWeight: '600', color: farben.text },
  reset: { alignSelf: 'center', minHeight: 44, justifyContent: 'center' },
  resetText: { color: farben.bordeaux, fontWeight: '600', fontSize: 15 },
  fuss: { padding: 20, paddingBottom: 32, backgroundColor: farben.weiss, borderTopWidth: 1, borderTopColor: farben.linie },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontWeight: '600' },
});
