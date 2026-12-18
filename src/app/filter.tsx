// Filter: Kategorie, Umkreis, Größe, Zustand, Preis und die Brautkleid-Merkmale.
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Filter, MAX_PREIS, useAppZustand } from '../appZustand';
import { Chip } from '../components/Chip';
import { PreisRegler } from '../components/PreisRegler';
import { EXTRAS, KATEGORIEN, SCHNITTE, STILE, UMFAENGE, ZUSTAENDE } from '../daten';
import { DE_GROESSEN, GROESSENSYSTEME, inAllenSystemen, vonDE } from '../groessen';
import { farben, schrift } from '../theme';

const UMKREISE = [10, 25, 50, 100, 150];

/** Hilfsfunktion: einen Wert in einer Liste an- oder abwählen */
function umschalten<T>(liste: T[], wert: T): T[] {
  return liste.includes(wert) ? liste.filter((x) => x !== wert) : [...liste, wert];
}

export default function FilterSeite() {
  const { filter, setFilter, resetFilter, gefilterteArtikel } = useAppZustand();
  const kleidFilterSichtbar = filter.kategorie === 'Alle' || filter.kategorie === 'Brautkleider';

  // Mehrfachauswahl-Chips für eine Liste im Filter
  const mehrfach = <K extends 'schnitte' | 'stile' | 'extras' | 'zustaende'>(feld: K, optionen: readonly Filter[K][number][]) =>
    optionen.map((o) => (
      <Chip
        key={o}
        text={o}
        aktiv={(filter[feld] as string[]).includes(o)}
        onPress={() => setFilter({ [feld]: umschalten(filter[feld] as string[], o) } as Partial<Filter>)}
      />
    ));

  return (
    <View style={styles.seite}>
      <ScrollView contentContainerStyle={styles.inhalt}>
        <Abschnitt titel="Kategorie">
          {(['Alle', ...KATEGORIEN] as const).map((k) => (
            <Chip key={k} text={k} aktiv={filter.kategorie === k} onPress={() => setFilter({ kategorie: k })} />
          ))}
        </Abschnitt>

        <Abschnitt titel="Umkreis" wert={`${filter.umkreisKm} km`}>
          {UMKREISE.map((km) => (
            <Chip key={km} text={`${km} km`} aktiv={filter.umkreisKm === km} onPress={() => setFilter({ umkreisKm: km })} />
          ))}
        </Abschnitt>

        <View style={{ gap: 10 }}>
          <Text style={styles.titel}>Preis</Text>
          <PreisRegler
            min={0}
            max={MAX_PREIS}
            von={filter.minPreis}
            bis={filter.maxPreis}
            aendern={(von, bis) => setFilter({ minPreis: von, maxPreis: bis })}
          />
        </View>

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

        <Abschnitt titel="Zustand">{mehrfach('zustaende', ZUSTAENDE)}</Abschnitt>

        {kleidFilterSichtbar && (
          <>
            <View style={styles.trenner}>
              <Text style={styles.trennerTitel}>Nur für Brautkleider</Text>
              <Text style={styles.klein}>Sobald du hier etwas wählst, siehst du nur noch Brautkleider.</Text>
            </View>

            <Abschnitt titel="Nur das Kleid oder ganzes Set">
              <Chip text="Alle" aktiv={filter.umfang === 'Alle'} onPress={() => setFilter({ umfang: 'Alle' })} />
              {UMFAENGE.map((u) => (
                <Chip key={u} text={u} aktiv={filter.umfang === u} onPress={() => setFilter({ umfang: u })} />
              ))}
            </Abschnitt>
            <Text style={[styles.klein, { marginTop: -16 }]}>Set heißt z. B. mit Schleier und Schuhen zusammen.</Text>

            <Abschnitt titel="Schnitt">{mehrfach('schnitte', SCHNITTE)}</Abschnitt>
            <Abschnitt titel="Stilrichtung">{mehrfach('stile', STILE)}</Abschnitt>
            <Abschnitt titel="Extras">{mehrfach('extras', EXTRAS)}</Abschnitt>

            <Abschnitt titel="Nach der Feier professionell gereinigt?">
              <Chip text="Ja, nur gereinigte" aktiv={filter.nurGereinigt} onPress={() => setFilter({ nurGereinigt: true })} />
              <Chip text="Nicht unbedingt" aktiv={!filter.nurGereinigt} onPress={() => setFilter({ nurGereinigt: false })} />
            </Abschnitt>
          </>
        )}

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
        <Text style={[styles.titel, { flexShrink: 1 }]}>{titel}</Text>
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
  klein: { fontSize: 12, color: farben.grau },
  wert: { fontSize: 17, fontWeight: '600', color: farben.text },
  trenner: { borderTopWidth: 1, borderTopColor: farben.linie, paddingTop: 20, gap: 4 },
  trennerTitel: { fontFamily: schrift.titel, fontSize: 24, color: farben.bordeaux },
  reset: { alignSelf: 'center', minHeight: 44, justifyContent: 'center' },
  resetText: { color: farben.bordeaux, fontWeight: '600', fontSize: 15 },
  fuss: { padding: 20, paddingBottom: 32, backgroundColor: farben.weiss, borderTopWidth: 1, borderTopColor: farben.linie },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontWeight: '600' },
});
