// Artikel-Detail: alle Infos zu einem Kleid, Schuh oder Accessoire.
import { ProfilBild } from '../../components/ProfilBild';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, Image, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { istGeboostet, useAppZustand } from '../../appZustand';
import { BOOSTER_TAGE, boosterPreis, euro } from '../../preise';
import { useKonto } from '../../konto';
import { ArtikelZeichnung } from '../../components/Icons';
import { LikePille } from '../../components/LikePille';
import { MappenAuswahl } from '../../components/MappenAuswahl';
import { PreisVorschlag } from '../../components/PreisVorschlag';
import { PremiumFenster } from '../../components/PremiumFenster';
import { MeldenFenster } from '../../components/MeldenFenster';
import { preisText, schuhGroesseText } from '../../daten';
import { farben, MAX_UMKREIS_KM, schrift } from '../../theme';

const MATERIAL_FARBEN = [farben.bordeaux, '#C98A9C', farben.salbei, '#B9A27A', farben.grau];

export default function ArtikelDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { alleArtikel, likeAnzahl, angebotSenden, gespraechOeffnen, reservierungAnfragen, artikelStatusSetzen, artikelBoosten, darfSchreiben, personBlockieren, premium } = useAppZustand();
  const [meldenOffen, setMeldenOffen] = useState(false);
  const [premiumOffen, setPremiumOffen] = useState(false);
  const [anprobePakete, setAnprobePakete] = useState(false);
  const [vorschlagOffen, setVorschlagOffen] = useState(false);
  const [mappenOffen, setMappenOffen] = useState(false);
  const { width: breite } = useWindowDimensions();
  const [fotoSeite, setFotoSeite] = useState(0);
  const a = alleArtikel.find((x) => x.id === id);
  // Ohne Premium: pro Woche nur zu einem neuen Artikel schreiben (siehe preise.ts)
  const { session, setGast, profil } = useKonto();
  // Chat öffnen, sobald er angelegt ist (bei echten Anzeigen dauert das einen Moment)
  const zumChat = (id: Promise<string>) =>
    id
      .then((chatId) => router.push(`/chat/${chatId}`))
      .catch((e) => Alert.alert('Das hat leider nicht geklappt', e instanceof Error ? e.message : ''));
  const anmeldenHinweis = (wofuer = 'Verkäuferinnen zu schreiben, Preise vorzuschlagen oder zu reservieren') =>
    Alert.alert('Kostenloses Konto', `Um ${wofuer}, brauchst du ein kostenloses Konto.`, [
      { text: 'Später', style: 'cancel' },
      { text: 'Anmelden', onPress: () => setGast(false) },
    ]);
  const mitPremiumPruefung = (weiter: () => void) => {
    // Ohne Konto: freundlich zur Anmeldung einladen (wie bei Vinted)
    if (!session) {
      anmeldenHinweis();
      return;
    }
    if (a && darfSchreiben(a.id)) weiter();
    else setPremiumOffen(true);
  };

  // Sicherheitsnetz: auch per Link nie etwas außerhalb der Höchstgrenze zeigen.
  if (!a || a.km > MAX_UMKREIS_KM) {
    return (
      <View style={styles.leer}>
        <Text style={styles.text}>Dieser Artikel ist nicht in deiner Nähe oder nicht mehr verfügbar.</Text>
      </View>
    );
  }

  return (
    <View style={styles.seite}>
      <ScrollView>
        {/* Fotos im Hochformat (3:4) und ganz sichtbar, nichts wird abgeschnitten */}
        <View style={[styles.bild, { backgroundColor: a.bildFarbe }, a.fotos?.length ? { height: Math.round(breite * 4 / 3) } : null]}>
          {a.fotos?.length ? (
            <>
              <ScrollView
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                style={StyleSheet.absoluteFill}
                onMomentumScrollEnd={(e) => setFotoSeite(Math.round(e.nativeEvent.contentOffset.x / breite))}
              >
                {a.fotos.map((uri, i) => (
                  <Image key={uri + i} source={{ uri }} style={{ width: breite, height: '100%' }} resizeMode="contain" />
                ))}
              </ScrollView>
              {a.fotos.length > 1 && <Text style={styles.fotoZaehler}>{fotoSeite + 1} / {a.fotos.length}</Text>}
            </>
          ) : (
            <ArtikelZeichnung kategorie={a.kategorie} farbe={farben.gold} groesse={210} />
          )}
          <LikePille artikel={a} gross />
        </View>

        <View style={styles.inhalt}>
          <View style={{ gap: 6 }}>
            <Text style={styles.klein}>{a.kategorie} · {a.marke}</Text>
            <Text style={styles.titel}>{a.titel}</Text>
            <Text style={styles.preis}>{preisText(a.preis)}</Text>
            <Text style={styles.grau}>
              ♡ {likeAnzahl(a) === 1 ? '1 Person hat' : `${likeAnzahl(a)} Personen haben`} diesen Artikel favorisiert
            </Text>
            {a.verkaeuferin !== 'Ich' && (
              <Pressable style={styles.mappeKnopf} onPress={() => setMappenOffen(true)}>
                <Text style={styles.mappeKnopfText}>＋ Zu Mappe hinzufügen</Text>
              </Pressable>
            )}
            {/* Virtuelle Anprobe: bei allem außer Unterwäsche & Lingerie. Ohne Paket erst die Pakete zeigen. */}
            {a.schmuck?.art !== 'Brautunterwäsche & Lingerie' && (
              <Pressable
                style={[styles.mappeKnopf, styles.anprobeKnopf]}
                onPress={() => (premium ? router.push({ pathname: '/anprobe', params: { artikel: a.id } }) : setAnprobePakete(true))}
              >
                <Text style={[styles.mappeKnopfText, { color: farben.weiss }]}>✨ Virtuell anprobieren</Text>
              </Pressable>
            )}
            <View style={styles.tags}>
              <Text style={[styles.tag, styles.tagGruen]}>{a.zustand}</Text>
              {a.gereinigt !== null && (
                <Text style={[styles.tag, a.gereinigt && styles.tagGruen]}>
                  {a.gereinigt ? 'Professionell gereinigt' : 'Nicht professionell gereinigt'}
                </Text>
              )}
              {a.anprobeVorOrt && <Text style={[styles.tag, styles.tagRosa]}>Anprobe vor dem Kauf möglich</Text>}
              {a.kollektion && <Text style={styles.tag}>Kollektion {a.kollektion}</Text>}
              <Text style={styles.tag}>{a.km} km · {a.ort}</Text>
            </View>
          </View>

          {a.kleid && (
            <Abschnitt titel="Das Kleid">
              <View style={styles.merkmale}>
                <Merkmal name="Umfang" wert={a.kleid.umfang} />
                {a.kleid.umfang === 'Ganzes Set' && (a.setTeile?.length ?? 0) > 0 && (
                  <Pressable style={styles.setKnopf} onPress={() => router.push(`/set/${a.id}`)}>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.setTitel}>Ganzes Set ansehen</Text>
                      <Text style={styles.grau}>Kleid + {a.setTeile!.map((t) => t.teil).join(', ')}</Text>
                    </View>
                    <Text style={styles.setPfeil}>›</Text>
                  </Pressable>
                )}
                {a.farbton && <Merkmal name="Farbe" wert={a.farbton} />}
                <Merkmal name="Schnitt" wert={a.kleid.schnitt} />
                {a.kleid.stile.length > 0 && <Merkmal name="Stil" wert={a.kleid.stile.join(', ')} />}
                {a.kleid.extras.length > 0 && <Merkmal name="Extras" wert={a.kleid.extras.join(', ')} />}
              </View>
            </Abschnitt>
          )}

          {a.schuh && (
            <Abschnitt titel="Der Schuh">
              <View style={styles.merkmale}>
                <Merkmal name="Größe" wert={schuhGroesseText(a.schuh.groesseEU)} />
                <Merkmal name="Modell" wert={a.schuh.modell} />
                {a.farbton && <Merkmal name="Farbe" wert={a.farbton} />}
                <Merkmal name="Absatzhöhe" wert={a.schuh.absatzhoehe} />
                <Merkmal name="Absatzform" wert={a.schuh.absatzform} />
                <Merkmal name="Material" wert={a.schuh.materialien.join(', ')} />
                <Merkmal name="Passform" wert={a.schuh.passform} />
                <Merkmal name="Schuhspitze" wert={a.schuh.spitze} />
                {a.schuh.verzierungen.length > 0 && <Merkmal name="Verzierung" wert={a.schuh.verzierungen.join(', ')} />}
                {a.schuh.stile?.length > 0 && <Merkmal name="Stil" wert={a.schuh.stile.join(', ')} />}
              </View>
            </Abschnitt>
          )}

          {a.schleier && (
            <Abschnitt titel="Der Schleier">
              <View style={styles.merkmale}>
                <Merkmal name="Länge" wert={a.schleier.laenge + (a.schleier.laengeCm ? ` (${a.schleier.laengeCm} cm)` : '')} />
                <Merkmal name="Form" wert={a.schleier.form} />
                <Merkmal name="Farbe" wert={a.schleier.farbe} />
                {a.schleier.materialien.length > 0 && <Merkmal name="Material" wert={a.schleier.materialien.join(', ')} />}
                {a.schleier.verzierungen.length > 0 && <Merkmal name="Verzierung" wert={a.schleier.verzierungen.join(', ')} />}
                {a.schleier.stile.length > 0 && <Merkmal name="Stil" wert={a.schleier.stile.join(', ')} />}
              </View>
            </Abschnitt>
          )}

          {a.schmuck && (
            <Abschnitt titel={a.kategorie === 'Schmuck' ? 'Der Schmuck' : 'Das Accessoire'}>
              <View style={styles.merkmale}>
                <Merkmal name="Art" wert={a.schmuck.art} />
                <Merkmal name="Umfang" wert={a.schmuck.umfang} />
                {a.farbton && <Merkmal name="Farbe" wert={a.farbton} />}
                {a.schmuck.farben.length > 0 && <Merkmal name="Farbe" wert={a.schmuck.farben.join(', ')} />}
                {a.schmuck.materialien.length > 0 && <Merkmal name="Material" wert={a.schmuck.materialien.join(', ')} />}
                {a.schmuck.stile.length > 0 && <Merkmal name="Stil" wert={a.schmuck.stile.join(', ')} />}
              </View>
            </Abschnitt>
          )}

          {(a.deGroesse !== null || (!a.schmuck && !a.schleier)) && (
          <Abschnitt titel={a.deGroesse !== null ? 'Größe (bestellte Größe vor der Schneiderei)' : 'Größe'}>
            {a.deGroesse !== null ? (
              <View style={styles.tabelle}>
                <View style={styles.zelle}>
                  <Text style={styles.klein}>DE / EU</Text>
                  <Text style={styles.wert}>{a.deGroesse}</Text>
                </View>
              </View>
            ) : (
              <Text style={styles.text}>{a.groessenText}</Text>
            )}
          </Abschnitt>
          )}

          {a.masse && (
            <Abschnitt titel="Maße (nach Änderungsschneiderei)">
              <View style={styles.masse}>
                {Object.entries({ Brust: a.masse.brust, Taille: a.masse.taille, Hüfte: a.masse.huefte, Länge: a.masse.laenge }).filter(([, cm]) => cm > 0).map(
                  ([name, cm]) => (
                    <View key={name} style={styles.mass}>
                      <Text style={styles.grau}>{name}</Text>
                      <Text style={styles.fett}>{cm} cm</Text>
                    </View>
                  ),
                )}
              </View>
            </Abschnitt>
          )}

          {!a.schuh && !a.schleier && (!a.schmuck || a.deGroesse !== null) && a.material.length > 0 && (
          <Abschnitt titel="Material">
            <View style={styles.balken}>
              {a.material.map((m, i) => (
                <View key={m.name} style={{ flex: m.anteil, backgroundColor: MATERIAL_FARBEN[i % MATERIAL_FARBEN.length] }} />
              ))}
            </View>
            {a.material.map((m) => (
              <Text key={m.name} style={styles.text}>
                <Text style={styles.fett}>{m.anteil} %</Text> {m.name}
              </Text>
            ))}
          </Abschnitt>
          )}

          <Abschnitt titel="Beschreibung">
            <Text style={[styles.text, { lineHeight: 21 }]}>{a.beschreibung}</Text>
          </Abschnitt>

          <View style={styles.verkaeuferin}>
            <ProfilBild url={a.verkaeuferin === 'Ich' ? profil?.bild_url : a.verkaeuferinBild} name={a.verkaeuferin} groesse={48} />
            <View>
              <Text style={styles.fett}>{a.verkaeuferin}</Text>
              <Text style={styles.grau}>Verkäuferin aus {a.ort}</Text>
            </View>
          </View>

          {/* Melden und Blockieren (verlangen Apple und Google) */}
          {a.verkaeuferin !== 'Ich' && (
            <View style={styles.meldenZeile}>
              <Text style={styles.meldenLink} onPress={() => (session ? setMeldenOffen(true) : anmeldenHinweis())}>Anzeige melden</Text>
              {a.echt && a.verkaeuferinId && (
                <Text
                  style={styles.meldenLink}
                  onPress={() =>
                    session
                      ? Alert.alert(`${a.verkaeuferin} blockieren?`, 'Du siehst ihre Anzeigen nicht mehr, und sie kann dir nicht mehr schreiben.', [
                          { text: 'Abbrechen', style: 'cancel' },
                          {
                            text: 'Blockieren',
                            style: 'destructive',
                            onPress: async () => {
                              const f = await personBlockieren(a.verkaeuferinId!);
                              if (f) Alert.alert('Das hat leider nicht geklappt', f);
                              else router.back();
                            },
                          },
                        ])
                      : anmeldenHinweis()
                  }
                >
                  Verkäuferin blockieren
                </Text>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {a.verkaeuferin === 'Ich' ? (
        // Eigene Anzeige: Status ändern (verkauft bleibt im Profil ausgegraut sichtbar)
        <View style={[styles.fuss, { flexDirection: 'column' }]}>
          {/* Boost: nachträglich buchen oder sehen, bis wann er läuft */}
          {a.status !== 'verkauft' &&
            (istGeboostet(a) ? (
              <Text style={styles.boostLaeuft}>
                🚀 Boost läuft bis {new Date(a.boostBis!).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}. Dein Artikel steht so lange ganz oben.
              </Text>
            ) : (
              <Pressable
                style={styles.reservieren}
                onPress={() =>
                  Alert.alert(
                    `Artikel boosten für ${euro(boosterPreis(a.preis))}?`,
                    `Dein Artikel steht ${BOOSTER_TAGE} Tage lang ganz oben bei den Käuferinnen und bekommt das Etikett „🚀 Boost“. Laufen mehrere Boosts gleichzeitig, wechseln sie sich oben ab.\n\nIn der Testversion ist der Boost noch kostenlos.`,
                    [
                      { text: 'Abbrechen', style: 'cancel' },
                      { text: 'Boosten', onPress: () => artikelBoosten(a.id) },
                    ],
                  )
                }
              >
                <Text style={styles.reservierenText}>🚀 Boosten · {euro(boosterPreis(a.preis))} für {BOOSTER_TAGE} Tage</Text>
              </Pressable>
            ))}
          <Text style={[styles.grau, { textAlign: 'center' }]}>
            {a.status === 'verkauft' ? 'Verkauft. Nur du siehst diese Anzeige noch.' : a.status === 'reserviert' ? 'Diese Anzeige ist reserviert.' : 'Das ist deine eigene Anzeige.'}
          </Text>
          <Pressable style={styles.reservieren} onPress={() => router.push(`/bearbeiten/${a.id}`)}>
            <Text style={styles.reservierenText}>Anzeige bearbeiten oder löschen</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            {a.status === 'reserviert' && (
              <Pressable style={[styles.knopf, styles.knopfHell]} onPress={() => artikelStatusSetzen(a.id, 'verfuegbar')}>
                <Text style={[styles.knopfText, { color: farben.bordeaux }]}>Reservierung aufheben</Text>
              </Pressable>
            )}
            {a.status === 'verkauft' ? (
              <Pressable style={[styles.knopf, styles.knopfHell]} onPress={() => artikelStatusSetzen(a.id, 'verfuegbar')}>
                <Text style={[styles.knopfText, { color: farben.bordeaux }]}>Wieder verfügbar</Text>
              </Pressable>
            ) : (
              <Pressable style={styles.knopf} onPress={() => artikelStatusSetzen(a.id, 'verkauft')}>
                <Text style={styles.knopfText}>Als verkauft markieren</Text>
              </Pressable>
            )}
          </View>
        </View>
      ) : a.status === 'verkauft' || a.status === 'reserviert' ? (
        <View style={styles.fuss}>
          <Text style={[styles.grau, { flex: 1, textAlign: 'center' }]}>
            {a.status === 'verkauft' ? 'Dieser Artikel ist leider schon verkauft.' : 'Dieser Artikel ist gerade reserviert.'}
          </Text>
          <Pressable style={styles.knopf} onPress={() => mitPremiumPruefung(() => zumChat(gespraechOeffnen(a.id)))}>
            <Text style={styles.knopfText}>Nachricht</Text>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.fuss, { flexDirection: 'column' }]}>
          <Pressable style={styles.reservieren} onPress={() => mitPremiumPruefung(() => zumChat(reservierungAnfragen(a.id)))}>
            <Text style={styles.reservierenText}>📌 Reservierung anfragen</Text>
          </Pressable>
          <View style={{ flexDirection: 'row', gap: 10 }}>
          <Pressable style={[styles.knopf, styles.knopfHell]} onPress={() => mitPremiumPruefung(() => setVorschlagOffen(true))}>
            <Text style={[styles.knopfText, { color: farben.bordeaux }]}>Preis vorschlagen</Text>
          </Pressable>
          <Pressable style={styles.knopf} onPress={() => mitPremiumPruefung(() => zumChat(gespraechOeffnen(a.id)))}>
            <Text style={styles.knopfText}>Nachricht</Text>
          </Pressable>
          </View>
        </View>
      )}
      <MappenAuswahl artikelId={a.id} sichtbar={mappenOffen} schliessen={() => setMappenOffen(false)} />
      <MeldenFenster sichtbar={meldenOffen} schliessen={() => setMeldenOffen(false)} titel="Anzeige melden" artikelId={a.echt ? a.id : undefined} personId={a.verkaeuferinId} />
      <PremiumFenster sichtbar={premiumOffen} schliessen={() => setPremiumOffen(false)} grund="nachricht" />
      <PremiumFenster sichtbar={anprobePakete} schliessen={() => setAnprobePakete(false)} grund="anprobe" />
      <PreisVorschlag
        artikel={a}
        sichtbar={vorschlagOffen}
        schliessen={() => setVorschlagOffen(false)}
        senden={(betrag) => {
          setVorschlagOffen(false);
          zumChat(angebotSenden(a.id, betrag));
        }}
      />
    </View>
  );
}

function Merkmal({ name, wert }: { name: string; wert: string }) {
  return (
    <View style={styles.merkmal}>
      <Text style={styles.grau}>{name}</Text>
      <Text style={[styles.fett, { flexShrink: 1, textAlign: 'right' }]}>{wert}</Text>
    </View>
  );
}

function Abschnitt({ titel, children }: { titel: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <Text style={styles.abschnitt}>{titel}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  meldenZeile: { flexDirection: 'row', justifyContent: 'center', gap: 20, paddingVertical: 8 },
  meldenLink: { fontSize: 13, color: farben.grau, textDecorationLine: 'underline' },
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  leer: { flex: 1, padding: 24, justifyContent: 'center' },
  fotoZaehler: {
    position: 'absolute', bottom: 12, right: 12, paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, overflow: 'hidden',
    backgroundColor: 'rgba(30,20,24,0.55)', color: '#FFFFFF', fontSize: 12, fontWeight: '600',
  },
  bild: { height: 320, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  inhalt: { padding: 20, gap: 22 },
  klein: { fontSize: 12, color: farben.grau },
  titel: { fontSize: 26, fontWeight: '600', color: farben.text, fontFamily: schrift.titel },
  preis: { fontSize: 22, fontWeight: '600', color: farben.text },
  tags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 4 },
  tag: {
    paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999, overflow: 'hidden',
    backgroundColor: farben.flaeche, fontSize: 12, fontWeight: '500', color: farben.text,
  },
  tagRosa: { backgroundColor: farben.bordeauxHell, color: farben.bordeaux },
  tagGruen: { backgroundColor: farben.salbeiHell, color: farben.salbeiText },
  abschnitt: { fontSize: 15, fontWeight: '600', color: farben.text },
  tabelle: { flexDirection: 'row', backgroundColor: farben.weiss, borderRadius: 12, borderWidth: 1, borderColor: farben.linie },
  zelle: { flex: 1, alignItems: 'center', paddingVertical: 8 },
  wert: { fontSize: 17, fontWeight: '600', color: farben.text },
  masse: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  merkmale: { backgroundColor: farben.weiss, borderRadius: 12, borderWidth: 1, borderColor: farben.linie },
  setKnopf: {
    flexDirection: 'row', alignItems: 'center', gap: 8, padding: 12, margin: 8,
    borderRadius: 12, backgroundColor: farben.bordeauxHell,
  },
  setTitel: { fontSize: 15, fontWeight: '600', color: farben.bordeaux },
  setPfeil: { fontSize: 26, color: farben.bordeaux },
  merkmal: { flexDirection: 'row', justifyContent: 'space-between', gap: 16, padding: 12, borderBottomWidth: 1, borderBottomColor: farben.flaeche },
  mass: {
    width: '48%', flexDirection: 'row', justifyContent: 'space-between', padding: 12,
    backgroundColor: farben.weiss, borderRadius: 12, borderWidth: 1, borderColor: farben.linie,
  },
  balken: { flexDirection: 'row', height: 10, borderRadius: 5, overflow: 'hidden' },
  text: { fontSize: 14, color: farben.text },
  grau: { fontSize: 13, color: farben.grau },
  fett: { fontSize: 14, fontWeight: '600', color: farben.text },
  verkaeuferin: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14,
    backgroundColor: farben.weiss, borderRadius: 16, borderWidth: 1, borderColor: farben.linie,
  },
  boostLaeuft: { textAlign: 'center', fontSize: 13, color: farben.bordeaux, fontFamily: schrift.textMittel },
  fuss: {
    flexDirection: 'row', gap: 10, padding: 20, paddingBottom: 32,
    backgroundColor: farben.weiss, borderTopWidth: 1, borderTopColor: farben.linie,
  },
  knopf: { flex: 1, height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  reservieren: { height: 40, borderRadius: 12, backgroundColor: farben.bordeauxHell, alignItems: 'center', justifyContent: 'center' },
  reservierenText: { color: farben.bordeaux, fontSize: 14, fontWeight: '600' },
  knopfHell: { backgroundColor: farben.weiss, borderWidth: 1.5, borderColor: farben.bordeaux },
  mappeKnopf: {
    alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999,
    borderWidth: 1, borderColor: farben.bordeaux, marginTop: 2,
  },
  anprobeKnopf: { backgroundColor: farben.bordeaux },
  mappeKnopfText: { color: farben.bordeaux, fontSize: 13, fontWeight: '600' },
  knopfText: { color: farben.weiss, fontSize: 15, fontWeight: '600' },
});
