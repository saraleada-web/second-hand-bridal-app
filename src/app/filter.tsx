// Filter: Kategorie, Umkreis, Größe, Zustand, Preis und die Brautkleid-Merkmale.
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Filter, MAX_PREIS, useAppZustand } from '../appZustand';
import { Chip } from '../components/Chip';
import { KmRegler } from '../components/KmRegler';
import { MarkenAuswahl } from '../components/MarkenAuswahl';
import { istKleidungsAccessoire, markenListenSchluessel } from '../daten';
import { PreisRegler } from '../components/PreisRegler';
import {
  ABSATZFORMEN, ABSATZHOEHEN, EXTRAS, FARBTOENE, KATEGORIEN, PASSFORMEN, SCHNITTE, SCHUH_MATERIALIEN, SCHUH_MODELLE,
  SCHUHGROESSEN, SCHUHSPITZEN, schuhGroesseText, STILE, UMFAENGE, VERZIERUNGEN, ZUSTAENDE,
  SCHLEIER_FARBEN, SCHLEIER_FORMEN, SCHLEIER_LAENGEN, SCHLEIER_MATERIALIEN, SCHLEIER_STILE, SCHLEIER_VERZIERUNGEN, SCHUH_STILE,
  ACCESSOIRE_ARTEN, SCHMUCK_ARTEN_GRUPPEN, SCHMUCK_FARBEN, SCHMUCK_MATERIALIEN, SCHMUCK_STILE, SCHMUCK_UMFAENGE,
} from '../daten';
import { DE_GROESSEN, GROESSENSYSTEME, inAllenSystemen, vonDE } from '../groessen';
import { farben, MAX_UMKREIS_KM, schrift } from '../theme';


/** Hilfsfunktion: einen Wert in einer Liste an- oder abwählen */
function umschalten<T>(liste: T[], wert: T): T[] {
  return liste.includes(wert) ? liste.filter((x) => x !== wert) : [...liste, wert];
}

export default function FilterSeite() {
  const { filter, setFilter, resetFilter, gefilterteArtikel } = useAppZustand();
  const kleidFilterSichtbar = filter.kategorie === 'Alle' || filter.kategorie === 'Brautkleider';
  const schuhFilterSichtbar = filter.kategorie === 'Alle' || filter.kategorie === 'Brautschuhe';
  const schleierSichtbar = filter.kategorie === 'Alle' || filter.kategorie === 'Schleier';
  const schmuckSichtbar = filter.kategorie === 'Alle' || filter.kategorie === 'Schmuck';
  const accessoiresSichtbar = filter.kategorie === 'Alle' || filter.kategorie === 'Accessoires';
  // Bei einer gewählten Kategorie nur deren Filter zeigen, bei „Alle“ alles (mit Zwischenüberschriften)
  const alle = filter.kategorie === 'Alle';
  // Accessoires mit Kleidergröße: Jacken und Lingerie
  const kleidungsAccGewaehlt = filter.kategorie === 'Accessoires' && filter.schmuckArten.some((a) => istKleidungsAccessoire(a));
  const farbeSichtbar = alle || filter.kategorie === 'Brautkleider' || filter.kategorie === 'Brautschuhe' || kleidungsAccGewaehlt;
  const groesseSichtbar = alle || filter.kategorie === 'Brautkleider' || kleidungsAccGewaehlt;

  // Mehrfachauswahl-Chips für eine Liste im Filter
  type ListenFeld = {
    [K in keyof Filter]: Filter[K] extends (string | number)[] ? K : never;
  }[keyof Filter];
  const mehrfach = (feld: ListenFeld, optionen: readonly (string | number)[], text?: (o: any) => string) =>
    optionen.map((o) => {
      const liste = filter[feld] as (string | number)[];
      return (
        <Chip
          key={String(o)}
          text={text ? text(o) : String(o)}
          aktiv={liste.includes(o)}
          onPress={() => setFilter({ [feld]: umschalten(liste, o) } as Partial<Filter>)}
        />
      );
    });

  return (
    <View style={styles.seite}>
      <ScrollView contentContainerStyle={styles.inhalt}>
        <Abschnitt titel="Kategorie">
          {(['Alle', ...KATEGORIEN] as const).map((k) => (
            <Chip key={k} text={k} aktiv={filter.kategorie === k} onPress={() => setFilter({ kategorie: k })} />
          ))}
        </Abschnitt>

        <Abschnitt titel="Umkreis" wert={`${filter.umkreisKm} km`}>
          <View style={{ width: '100%' }}>
            <KmRegler min={1} max={MAX_UMKREIS_KM} wert={filter.umkreisKm} aendern={(km) => setFilter({ umkreisKm: km })} />
          </View>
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

        <View style={{ gap: 10 }}>
          <Text style={styles.titel}>Marke</Text>
          <MarkenAuswahl
            liste={markenListenSchluessel(filter.kategorie, filter.schmuckArten.length === 1 ? filter.schmuckArten[0] : undefined)}
            wert={filter.marke}
            aendern={(m) => setFilter({ marke: m })}
          />
        </View>

        {farbeSichtbar && (
          <Abschnitt titel="Farbe">{mehrfach('farbtoene', FARBTOENE)}</Abschnitt>
        )}

        {groesseSichtbar && (
        <>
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

        </>
        )}

        <Abschnitt titel="Zustand">{mehrfach('zustaende', ZUSTAENDE)}</Abschnitt>

        {kleidFilterSichtbar && (
          <>
            {alle && <View style={styles.trenner}>
              <Text style={styles.trennerTitel}>Nur für Brautkleider</Text>
              <Text style={styles.klein}>Sobald du hier etwas wählst, siehst du nur noch Brautkleider.</Text>
            </View>}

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

        {schuhFilterSichtbar && (
          <>
            {alle && <View style={styles.trenner}>
              <Text style={styles.trennerTitel}>Nur für Brautschuhe</Text>
              <Text style={styles.klein}>Sobald du hier etwas wählst, siehst du nur noch Brautschuhe.</Text>
            </View>}
            <Abschnitt titel="Schuhgröße (EU)">{mehrfach('schuhGroessen', SCHUHGROESSEN, (g) => schuhGroesseText(g).replace('EU ', ''))}</Abschnitt>
            <Abschnitt titel="Schuhart / Modell">{mehrfach('modelle', SCHUH_MODELLE)}</Abschnitt>
            <Abschnitt titel="Absatzhöhe">{mehrfach('absatzhoehen', ABSATZHOEHEN)}</Abschnitt>
            <Abschnitt titel="Absatzform">{mehrfach('absatzformen', ABSATZFORMEN)}</Abschnitt>
            <Abschnitt titel="Material">{mehrfach('schuhMaterialien', SCHUH_MATERIALIEN)}</Abschnitt>
            <Abschnitt titel="Passform">{mehrfach('passformen', PASSFORMEN)}</Abschnitt>
            <Abschnitt titel="Schuhspitze">{mehrfach('spitzen', SCHUHSPITZEN)}</Abschnitt>
            <Abschnitt titel="Verzierung">{mehrfach('verzierungen', VERZIERUNGEN)}</Abschnitt>
            <Abschnitt titel="Stil">{mehrfach('schuhStile', SCHUH_STILE)}</Abschnitt>
          </>
        )}

        {schleierSichtbar && (
          <>
            {alle && <View style={styles.trenner}>
              <Text style={styles.trennerTitel}>Nur für Schleier</Text>
              <Text style={styles.klein}>Sobald du hier etwas wählst, siehst du nur noch Schleier.</Text>
            </View>}
            <Abschnitt titel="Schleierlänge">{mehrfach('schleierLaengen', SCHLEIER_LAENGEN)}</Abschnitt>
            <View style={{ gap: 8 }}>
              <Text style={styles.titel}>Länge in cm (optional)</Text>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <ZahlFeld platzhalter="von" wert={filter.schleierCmVon} aendern={(v) => setFilter({ schleierCmVon: v })} />
                <ZahlFeld platzhalter="bis" wert={filter.schleierCmBis} aendern={(v) => setFilter({ schleierCmBis: v })} />
              </View>
            </View>
            <Abschnitt titel="Schleierform / Schnitt">{mehrfach('schleierFormen', SCHLEIER_FORMEN)}</Abschnitt>
            <Abschnitt titel="Farbe">{mehrfach('schleierFarben', SCHLEIER_FARBEN)}</Abschnitt>
            <Abschnitt titel="Material">{mehrfach('schleierMaterialien', SCHLEIER_MATERIALIEN)}</Abschnitt>
            <Abschnitt titel="Verzierung">{mehrfach('schleierVerzierungen', SCHLEIER_VERZIERUNGEN)}</Abschnitt>
            <Abschnitt titel="Stil">{mehrfach('schleierStile', SCHLEIER_STILE)}</Abschnitt>
          </>
        )}

        {(schmuckSichtbar || accessoiresSichtbar) && (
          <>
            {alle && <View style={styles.trenner}>
              <Text style={styles.trennerTitel}>
                {schmuckSichtbar && accessoiresSichtbar ? 'Nur für Schmuck und Accessoires' : schmuckSichtbar ? 'Nur für Schmuck' : 'Nur für Accessoires'}
              </Text>
              <Text style={styles.klein}>Sobald du hier etwas wählst, siehst du nur noch diese Artikel.</Text>
            </View>}
            <Abschnitt titel="Einzelstück oder Set">
              <Chip text="Alle" aktiv={filter.schmuckUmfang === 'Alle'} onPress={() => setFilter({ schmuckUmfang: 'Alle' })} />
              {SCHMUCK_UMFAENGE.map((u) => (
                <Chip key={u} text={u} aktiv={filter.schmuckUmfang === u} onPress={() => setFilter({ schmuckUmfang: u })} />
              ))}
            </Abschnitt>
            {schmuckSichtbar &&
              SCHMUCK_ARTEN_GRUPPEN.map((g) => (
                <Abschnitt key={g.gruppe} titel={g.gruppe}>{mehrfach('schmuckArten', g.arten)}</Abschnitt>
              ))}
            {accessoiresSichtbar && <Abschnitt titel="Art des Accessoires">{mehrfach('schmuckArten', ACCESSOIRE_ARTEN)}</Abschnitt>}
            <Abschnitt titel="Farbe">{mehrfach('schmuckFarben', SCHMUCK_FARBEN)}</Abschnitt>
            <Abschnitt titel="Material">{mehrfach('schmuckMaterialien', SCHMUCK_MATERIALIEN)}</Abschnitt>
            <Abschnitt titel="Stil">{mehrfach('schmuckStile', SCHMUCK_STILE)}</Abschnitt>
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

function ZahlFeld({ platzhalter, wert, aendern }: { platzhalter: string; wert: number | null; aendern: (v: number | null) => void }) {
  return (
    <TextInput
      value={wert === null ? '' : String(wert)}
      onChangeText={(t) => {
        const nur = t.replace(/[^0-9]/g, '');
        aendern(nur === '' ? null : Number(nur));
      }}
      placeholder={`${platzhalter} cm`}
      placeholderTextColor={farben.grau}
      keyboardType="number-pad"
      style={[styles.eingabe, { flex: 1 }]}
    />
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
  eingabe: {
    minHeight: 46, borderWidth: 1, borderColor: farben.linie, borderRadius: 12, paddingHorizontal: 12,
    backgroundColor: farben.weiss, fontSize: 15, color: farben.text,
  },
  wert: { fontSize: 17, fontWeight: '600', color: farben.text },
  trenner: { borderTopWidth: 1, borderTopColor: farben.linie, paddingTop: 20, gap: 4 },
  trennerTitel: { fontFamily: schrift.titel, fontSize: 24, color: farben.bordeaux },
  reset: { alignSelf: 'center', minHeight: 44, justifyContent: 'center' },
  resetText: { color: farben.bordeaux, fontWeight: '600', fontSize: 15 },
  fuss: { padding: 20, paddingBottom: 32, backgroundColor: farben.weiss, borderTopWidth: 1, borderTopColor: farben.linie },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontWeight: '600' },
});
