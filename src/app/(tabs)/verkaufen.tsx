// Artikel einstellen: das Formular für Verkäuferinnen. Dasselbe Formular dient zum Bearbeiten einer eigenen Anzeige
// (Seite bearbeiten/[id]), dann mit allen Angaben vorausgefüllt.
import { router } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { istGeboostet, useAppZustand } from '../../appZustand';
import { Chip } from '../../components/Chip';
import { FotoAuswahl, Hintergrund } from '../../components/FotoAuswahl';
import { MarkenAuswahl } from '../../components/MarkenAuswahl';
import { OrtAuswahl } from '../../components/OrtAuswahl';
import { useKonto } from '../../konto';
import { ALLE_ORTE, Ort } from '../../orte';
import { naechsteStadt } from '../../standort';
import { LogoZeichen } from '../../components/Logo';
import {
  ABSATZFORMEN, ABSATZHOEHEN, Extra, EXTRAS, Farbton, FARBTOENE, Kategorie, KATEGORIEN, Material, PASSFORMEN, Schnitt, SCHNITTE,
  SCHUH_MATERIALIEN, SCHUH_MODELLE, SCHUHGROESSEN, SchuhMerkmale, SCHUHSPITZEN, schuhGroesseText, Stil, STILE, Umfang, UMFAENGE,
  VERZIERUNGEN, Zustand, ZUSTAENDE, SCHUH_STILE,
  SCHLEIER_FARBEN, SCHLEIER_FORMEN, SCHLEIER_LAENGEN, SCHLEIER_MATERIALIEN, SCHLEIER_STILE, SCHLEIER_VERZIERUNGEN, SchleierMerkmale,
  MARKEN_LISTEN, markenListenSchluessel, istKleidungsAccessoire, ACCESSOIRE_ARTEN, SCHMUCK_ARTEN_GRUPPEN, SCHMUCK_FARBEN, SCHMUCK_MATERIALIEN, SCHMUCK_STILE, SCHMUCK_UMFAENGE, SchmuckMerkmale, SET_TEILE, SetTeil,
} from '../../daten';
import { DE_GROESSEN, GROESSENSYSTEME, Groessensystem, vonDE } from '../../groessen';
import { boosterPreis, BOOSTER_TAGE, euro } from '../../preise';
import { farben, MAX_UMKREIS_KM, schrift, PLATZ_FUER_LEISTE } from '../../theme';

const FARBEN_FUER_BILD = ['#F9E9EF', '#F5EFE6', '#F1ECE4', '#F3EDEE', '#F7F3EC'];

/** Die Anzeige ist gespeichert, aber der Boost hat nicht geklappt */
const boostHinweis = (fehler?: string | null) => (fehler ? `\n\nNur der Boost hat nicht geklappt: ${fehler}` : '');

export default function Verkaufen() {
  return <AnzeigeFormular />;
}

/** bearbeitenId gesetzt: eigene Anzeige bearbeiten statt neu einstellen */
export function AnzeigeFormular({ bearbeitenId }: { bearbeitenId?: string }) {
  const { artikelHinzufuegen, artikelAendern, artikelLoeschen, alleArtikel, eigeneMarken, standort } = useAppZustand();
  const bearbeiten = bearbeitenId ? alleArtikel.find((a) => a.id === bearbeitenId && a.verkaeuferin === 'Ich') : undefined;
  const { session, setGast } = useKonto();
  // Wo kann man den Artikel ansehen/anprobieren? (Stadt, keine genaue Adresse)
  // Vorschlag: die Stadt aus unserer Liste, die dem eigenen Standort am nächsten liegt
  const vorschlag = (): Ort | null => (standort.status === 'erlaubt' ? naechsteStadt(standort) : null);
  const [ort, setOrt] = useState<Ort | null>(vorschlag);
  const [ortAngefasst, setOrtAngefasst] = useState(false);
  useEffect(() => {
    if (!ortAngefasst && !ort) setOrt(vorschlag());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [standort]);
  const [speichert, setSpeichert] = useState(false);
  const [kategorie, setKategorie] = useState<Kategorie>('Brautkleid');
  const [titel, setTitel] = useState('');
  const [marke, setMarke] = useState('');
  const [system, setSystem] = useState<Groessensystem>('DE');
  const [deGroesse, setDeGroesse] = useState<number | null>(null);
  const [masse, setMasse] = useState({ brust: '', taille: '', huefte: '', laenge: '' });
  const [material, setMaterial] = useState<{ name: string; anteil: string }[]>([{ name: '', anteil: '' }]);
  const [kollektion, setKollektion] = useState('');
  const [zustand, setZustand] = useState<Zustand | null>(null);
  const [gereinigt, setGereinigt] = useState<boolean | null>(null);
  const [umfang, setUmfang] = useState<Umfang | null>(null);
  const [schnitt, setSchnitt] = useState<Schnitt | null>(null);
  const [stile, setStile] = useState<Stil[]>([]);
  const [extras, setExtras] = useState<Extra[]>([]);
  const [farbton, setFarbton] = useState<Farbton | null>(null);
  // Schuh-Angaben: am Anfang leer, deshalb "Partial" (= noch nicht alles ausgefüllt)
  const LEERER_SCHUH: Partial<SchuhMerkmale> = { materialien: [], verzierungen: [], stile: [] };
  const [schuh, setSchuh] = useState<Partial<SchuhMerkmale>>(LEERER_SCHUH);
  const LEERER_SCHMUCK: Partial<SchmuckMerkmale> = { farben: [], materialien: [], stile: [] };
  const [schmuck, setSchmuck] = useState<Partial<SchmuckMerkmale>>(LEERER_SCHMUCK);
  const LEERER_SCHLEIER: Partial<SchleierMerkmale> = { materialien: [], verzierungen: [], stile: [] };
  const [schleier, setSchleier] = useState<Partial<SchleierMerkmale>>(LEERER_SCHLEIER);
  const [schleierCm, setSchleierCm] = useState('');
  const [preis, setPreis] = useState('');
  const [fotos, setFotos] = useState<string[]>([]);
  const [fehlerListe, setFehlerListe] = useState<string[]>([]);
  // Nach einem Versuch mit fehlenden Pflichtfeldern werden deren Titel dezent rot
  const [versucht, setVersucht] = useState(false);
  const rot = (leer: boolean) => versucht && leer;
  const [hintergruende, setHintergruende] = useState<Record<string, Hintergrund>>({});
  const [booster, setBooster] = useState(false);
  const [anprobeVorOrt, setAnprobeVorOrt] = useState(false);
  // Der Boost-Preis richtet sich nach dem Verkaufspreis; angezeigt wird nur der Preis, der gerade gilt
  const preisZahl = Number(preis.replace(',', '.')) || 0;
  // Set: weitere Teile mit eigenen Fotos und kurzer Beschreibung
  const [setTeile, setSetTeile] = useState<SetTeil[]>([]);
  const [beschreibung, setBeschreibung] = useState('');

  const istKleid = kategorie === 'Brautkleid';
  const istSchuh = kategorie === 'Brautschuhe';
  const istSchmuck = kategorie === 'Schmuck' || kategorie === 'Accessoires';
  const mitKleidergroesse = istKleid || (kategorie === 'Accessoires' && istKleidungsAccessoire(schmuck.art));
  const mitFarbe = istKleid || istSchuh || mitKleidergroesse;
  const istSchleier = kategorie === 'Schleier';
  // Jacken und Lingerie sind Kleidung: mit Größe, Kleider-Farben und Markenliste
  const istKleidungsAcc = kategorie === 'Accessoires' && istKleidungsAccessoire(schmuck.art);
  const markenSchluessel = markenListenSchluessel(kategorie, schmuck.art);
  const mitReinigung = istKleid || istSchleier;
  // Anprobe vor dem Kauf: bei allem außer Unterwäsche & Lingerie
  const mitAnprobeVorOrt = !(kategorie === 'Accessoires' && schmuck.art === 'Brautunterwäsche & Lingerie');
  const summe = material.reduce((s, m) => s + (Number(m.anteil) || 0), 0);

  // Beim Bearbeiten: einmal alle Felder mit den gespeicherten Angaben füllen
  const vorausgefuellt = useRef(false);
  useEffect(() => {
    if (!bearbeiten || vorausgefuellt.current) return;
    vorausgefuellt.current = true;
    const a = bearbeiten;
    const text = (z?: number | null) => (z ? String(z) : '');
    setKategorie(a.kategorie);
    setTitel(a.titel);
    setMarke(a.marke);
    setDeGroesse(a.deGroesse);
    setPreis(String(a.preis));
    setZustand(a.zustand);
    setGereinigt(a.gereinigt ?? null);
    setKollektion(text(a.kollektion));
    setBeschreibung(a.beschreibung ?? '');
    setFotos(a.fotos ?? []);
    setHintergruende((a.fotoHintergruende ?? {}) as Record<string, Hintergrund>);
    setAnprobeVorOrt(!!a.anprobeVorOrt);
    setFarbton(a.farbton ?? null);
    if (a.kleid) {
      setUmfang(a.kleid.umfang);
      setSchnitt(a.kleid.schnitt);
      setStile(a.kleid.stile ?? []);
      setExtras(a.kleid.extras ?? []);
    }
    if (a.setTeile) setSetTeile(a.setTeile);
    if (a.masse) setMasse({ brust: text(a.masse.brust), taille: text(a.masse.taille), huefte: text(a.masse.huefte), laenge: text(a.masse.laenge) });
    if (a.schuh) setSchuh(a.schuh);
    if (a.schmuck) setSchmuck(a.schmuck);
    if (a.schleier) {
      setSchleier(a.schleier);
      setSchleierCm(text(a.schleier.laengeCm));
    }
    const freieMaterialien = (a.material ?? []).filter((m) => m.anteil > 0);
    if (freieMaterialien.length) setMaterial(freieMaterialien.map((m) => ({ name: m.name, anteil: String(m.anteil) })));
    setOrt(ALLE_ORTE.find((o) => o.name === a.ort) ?? (a.breite !== undefined && a.laenge !== undefined ? { name: a.ort, breite: a.breite, laenge: a.laenge } : null));
    setOrtAngefasst(true);
  }, [bearbeiten]);

  async function einstellen() {
    const fehler: string[] = [];
    // Pflichtfelder für alle Kategorien: Marke, Größe (wo es eine gibt), Stil, Farbe, Zustand,
    // bei Kleid und Schleier zusätzlich: gereinigt ja/nein.
    if (fotos.length === 0) fehler.push('Mindestens 1 Foto');
    if (!titel.trim()) fehler.push('Titel');
    if (!marke.trim()) fehler.push('Marke (oder „Unbekannt“)');
    if (marke.trim() && ![...MARKEN_LISTEN[markenSchluessel], ...(eigeneMarken[markenSchluessel] ?? [])].some((m) => m.toLowerCase() === marke.trim().toLowerCase()))
      fehler.push('Marke aus der Liste wählen oder als neue Marke anlegen');
    if (mitKleidergroesse && deGroesse === null) fehler.push('Größe');
    if (!(Number(preis) > 0)) fehler.push('Preis');
    if (!ort) fehler.push('Ort');
    if (!zustand) fehler.push('Zustand');
    if (istKleid && !umfang) fehler.push('Nur das Kleid oder ganzes Set');
    const istSet = istKleid && umfang === 'Ganzes Set';
    if (istSet && setTeile.length === 0) fehler.push('Was gehört zum Set?');
    if (istSet) for (const t of setTeile) if (t.fotos.length === 0) fehler.push(`Fotos: ${t.teil}`);
    if (istKleid && !schnitt) fehler.push('Schnitt');
    if (istKleid && stile.length === 0) fehler.push('Stilrichtung');
    if (mitFarbe && !farbton) fehler.push('Farbe');
    if (istSchuh) {
      if (!schuh.groesseEU) fehler.push('Schuhgröße');
      if (!schuh.modell) fehler.push('Schuhart / Modell');
      if (!schuh.absatzhoehe) fehler.push('Absatzhöhe');
      if (!schuh.absatzform) fehler.push('Absatzform');
      if (!schuh.materialien?.length) fehler.push('Material');
      if (!schuh.passform) fehler.push('Passform');
      if (!schuh.spitze) fehler.push('Schuhspitze');
      if (!schuh.stile?.length) fehler.push('Stil');
    }
    if (istSchmuck) {
      if (!schmuck.umfang) fehler.push('Einzelstück oder Set');
      if (!schmuck.art) fehler.push(kategorie === 'Schmuck' ? 'Schmuckart' : 'Art des Accessoires');
      if (!istKleidungsAcc && !schmuck.farben?.length) fehler.push('Farbe');
      if (!schmuck.stile?.length) fehler.push('Stil');
    }
    if (istSchleier) {
      if (!schleier.laenge) fehler.push('Schleierlänge');
      if (!schleier.form) fehler.push('Schleierform');
      if (!schleier.farbe) fehler.push('Farbe');
      if (!schleier.stile?.length) fehler.push('Stil');
    }
    if (mitReinigung && gereinigt === null) fehler.push('Professionell gereinigt? (Ja oder Nein)');
    if ((istKleid || istKleidungsAcc) && material.some((m) => m.name.trim()) && summe !== 100) fehler.push('Material muss zusammen 100 % ergeben');
    if (fehler.length || !zustand || !ort) {
      setFehlerListe(fehler);
      setVersucht(true);
      return;
    }
    setFehlerListe([]);
    setVersucht(false);
    const zahl = (t: string) => Number(t) || 0;
    setSpeichert(true);
    const daten = {
      kategorie,
      titel: titel.trim(),
      marke: marke.trim(),
      preis: Number(preis),
      deGroesse: mitKleidergroesse ? deGroesse : null,
      groessenText: istSchuh && schuh.groesseEU ? schuhGroesseText(schuh.groesseEU) : undefined,
      km: 0,
      ort: ort.name,
      breite: ort.breite,
      laenge: ort.laenge,
      kollektion: Number(kollektion) || null,
      zustand,
      gereinigt: mitReinigung ? gereinigt : null,
      anprobeVorOrt: mitAnprobeVorOrt && anprobeVorOrt ? true : undefined,
      kleid: istKleid && umfang && schnitt ? { umfang, schnitt, stile, extras } : undefined,
      schuh: istSchuh ? (schuh as SchuhMerkmale) : undefined,
      schmuck: istSchmuck ? (schmuck as SchmuckMerkmale) : undefined,
      schleier: istSchleier
        ? ({ ...schleier, laengeCm: Number(schleierCm) || undefined } as SchleierMerkmale)
        : undefined,
      farbton: mitFarbe && farbton ? farbton : undefined,
      material: istSchuh
        ? (schuh.materialien ?? []).map((m) => ({ name: m, anteil: 0 }))
        : istSchmuck
        ? istKleidungsAcc
          ? material.filter((m) => m.name.trim()).map<Material>((m) => ({ name: m.name.trim(), anteil: Number(m.anteil) || 0 }))
          : (schmuck.materialien ?? []).map((m) => ({ name: m, anteil: 0 }))
        : istSchleier
        ? (schleier.materialien ?? []).map((m) => ({ name: m, anteil: 0 }))
        : material.filter((m) => m.name.trim()).map<Material>((m) => ({ name: m.name.trim(), anteil: zahl(m.anteil) })),
      setTeile: istKleid && umfang === 'Ganzes Set' ? setTeile : undefined,
      masse: istKleid && (['brust', 'taille', 'huefte', 'laenge'] as const).some((k) => Number(masse[k]) > 0)
        ? { brust: zahl(masse.brust), taille: zahl(masse.taille), huefte: zahl(masse.huefte), laenge: zahl(masse.laenge) }
        : undefined,
      beschreibung: beschreibung.trim(),
      verkaeuferin: 'Ich',
      fotos,
      fotoHintergruende: hintergruende,
      boostBis: bearbeiten && istGeboostet(bearbeiten) ? bearbeiten.boostBis : booster ? Date.now() + BOOSTER_TAGE * 24 * 60 * 60 * 1000 : undefined,
      bildFarbe: bearbeiten?.bildFarbe ?? FARBEN_FUER_BILD[Math.floor(Math.random() * FARBEN_FUER_BILD.length)],
    };
    if (bearbeiten) {
      // Änderungen speichern: Status, Herzen und Boost bleiben, wie sie sind
      const { fehler: f, boostFehler } = await artikelAendern(bearbeiten.id, { ...daten, status: bearbeiten.status });
      setSpeichert(false);
      if (f) return Alert.alert('Das hat leider nicht geklappt', f);
      Alert.alert('Gespeichert', 'Deine Änderungen sind jetzt für alle zu sehen.' + boostHinweis(boostFehler));
      router.back();
      return;
    }
    const { fehler: fehlerBeimSpeichern, boostFehler } = await artikelHinzufuegen(daten);
    setSpeichert(false);
    if (fehlerBeimSpeichern) {
      Alert.alert('Das hat leider nicht geklappt', fehlerBeimSpeichern);
      return;
    }
    Alert.alert('Eingestellt!', 'Dein Artikel ist jetzt für alle Käuferinnen zu sehen.' + boostHinweis(boostFehler));
    setTitel(''); setMarke(''); setPreis(''); setBeschreibung(''); setGereinigt(null); setUmfang(null); setSchnitt(null); setStile([]); setExtras([]); setFarbton(null); setSchuh(LEERER_SCHUH); setSchmuck(LEERER_SCHMUCK); setSchleier(LEERER_SCHLEIER); setSchleierCm(''); setZustand(null); setDeGroesse(null); setFotos([]); setBooster(false); setAnprobeVorOrt(false); setSetTeile([]); setHintergruende({}); setOrt(vorschlag()); setOrtAngefasst(false);
    router.navigate('/');
  }

  // Kleidergröße mit Umrechnung (für Kleider, Jacken und Lingerie)
  const groessenBlock = (
    <Feld titel="Größe laut Etikett *" fehlt={rot(deGroesse === null)}>
      <View style={styles.hinweisGold}>
        <Text style={[styles.hinweisText, { color: farben.text }]}>
          Bitte die ursprünglich bestellte Größe angeben, also die Größe VOR der Schneiderei. Die geänderten Maße trägst du weiter unten ein.
        </Text>
      </View>
      <View style={styles.chips}>
        {GROESSENSYSTEME.map((s) => (
          <Chip key={s} text={s} rund={false} aktiv={system === s} onPress={() => setSystem(s)} />
        ))}
      </View>
      <View style={styles.chips}>
        {DE_GROESSEN.map((de) => (
          <Chip key={de} text={String(vonDE(de, system))} rund={false} aktiv={deGroesse === de} onPress={() => setDeGroesse(de)} />
        ))}
      </View>
      {deGroesse !== null && (
      <View style={styles.hinweis}>
        <Text style={styles.hinweisText}>
          Käuferinnen sehen: Gr. {deGroesse} (DE/EU){system !== 'DE' ? `, umgerechnet von ${system} ${vonDE(deGroesse, system)}` : ''}
        </Text>
      </View>
      )}
    </Feld>
  );

  // Verkaufen nur mit Konto: freundlich zur Anmeldung einladen
  if (bearbeitenId && !bearbeiten) {
    return (
      <View style={styles.anmeldenBox}>
        <Text style={styles.anmeldenText}>Diese Anzeige gibt es nicht mehr.</Text>
      </View>
    );
  }

  if (!session) {
    return (
      <SafeAreaView style={styles.seite} edges={['top']}>
        <View style={styles.anmeldenBox}>
          <LogoZeichen groesse={54} />
          <Text style={styles.anmeldenTitel}>Schön, dass du verkaufen möchtest</Text>
          <Text style={styles.anmeldenText}>
            Um zu verkaufen, brauchst du ein kostenloses Konto. So können dich Käuferinnen anschreiben, und du siehst, wie viele Herzen deine Stücke bekommen.
          </Text>
          <Pressable style={[styles.knopf, { alignSelf: 'stretch' }]} onPress={() => setGast(false)}>
            <Text style={styles.knopfText}>Anmelden oder registrieren</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.seite} edges={bearbeiten ? [] : ['top']}>
      <ScrollView contentContainerStyle={styles.inhalt} keyboardShouldPersistTaps="handled">
        {!bearbeiten && <Text style={styles.ueberschrift}>Artikel einstellen</Text>}
        <Text style={styles.klein}>Felder mit * sind Pflicht.</Text>

        <Feld titel={istKleid && umfang === 'Ganzes Set' ? 'Fotos vom Kleid *' : 'Fotos *'} fehlt={rot(fotos.length === 0)}>
          <FotoAuswahl fotos={fotos} aendern={setFotos} hintergruende={hintergruende} hintergruendeAendern={setHintergruende} />
          <Text style={styles.klein}>Das erste Foto ist dein Titelbild. Am besten zeigt es das ganze Teil von vorne, so klappt auch die virtuelle Anprobe am besten.</Text>
        </Feld>

        <Feld titel="Kategorie">
          <View style={styles.chips}>
            {KATEGORIEN.map((k) => (
              <Chip key={k} text={k} aktiv={kategorie === k} onPress={() => setKategorie(k)} />
            ))}
          </View>
        </Feld>

        <Feld titel="Titel *" fehlt={rot(!titel.trim())}>
          <Eingabe wert={titel} aendern={setTitel} platzhalter="z. B. Spitzenkleid in A-Linie" />
        </Feld>
        <Feld titel="Marke *" fehlt={rot(!marke.trim() || fehlerListe.some((f) => f.startsWith('Marke')))}>
          <MarkenAuswahl liste={markenSchluessel} wert={marke} aendern={setMarke} neueErlaubt />
        </Feld>

        {istKleid && (
          <>
            <Feld titel="Nur das Kleid oder ganzes Set? *" fehlt={rot(!umfang)}>
              <View style={styles.chips}>
                {UMFAENGE.map((u) => (
                  <Chip key={u} text={u} aktiv={umfang === u} onPress={() => setUmfang(u)} />
                ))}
              </View>
              <Text style={styles.klein}>
                Mit Set sind mehrere Artikel für ein gesamtes Outfit gemeint, z. B. Kleid mit Schleier, Schuhen und Schmuck, die zusammen verkauft werden.
              </Text>
            </Feld>
            {umfang === 'Ganzes Set' && (
              <>
                <Feld titel="Was gehört außer dem Kleid zum Set? *" fehlt={rot(setTeile.length === 0)}>
                  <View style={styles.chips}>
                    {SET_TEILE.map((t) => {
                      const aktiv = setTeile.some((x) => x.teil === t);
                      return (
                        <Chip
                          key={t}
                          text={t}
                          aktiv={aktiv}
                          onPress={() =>
                            setSetTeile(aktiv ? setTeile.filter((x) => x.teil !== t) : [...setTeile, { teil: t, fotos: [] }])
                          }
                        />
                      );
                    })}
                  </View>
                </Feld>
                {setTeile.map((t) => {
                  const aendernTeil = (neu: Partial<SetTeil>) =>
                    setSetTeile(setTeile.map((x) => (x.teil === t.teil ? { ...x, ...neu } : x)));
                  return (
                    <Feld key={t.teil} titel={`Set-Teil: ${t.teil}`} fehlt={rot(t.fotos.length === 0)}>
                      <View style={styles.setTeil}>
                        <Text style={styles.klein}>Fotos: {t.teil} *</Text>
                        <FotoAuswahl fotos={t.fotos} aendern={(fotos) => aendernTeil({ fotos })} hintergruende={hintergruende} hintergruendeAendern={setHintergruende} />
                        <Eingabe
                          wert={t.beschreibung ?? ''}
                          aendern={(b) => aendernTeil({ beschreibung: b })}
                          platzhalter="Kurze Beschreibung (optional), z. B. Länge, Größe"
                        />
                      </View>
                    </Feld>
                  );
                })}
              </>
            )}
            <Feld titel="Schnitt *" fehlt={rot(!schnitt)}>
              <View style={styles.chips}>
                {SCHNITTE.map((x) => (
                  <Chip key={x} text={x} aktiv={schnitt === x} onPress={() => setSchnitt(x)} />
                ))}
              </View>
            </Feld>
            <Feld titel="Stilrichtung * (mehrere möglich)" fehlt={rot(stile.length === 0)}>
              <View style={styles.chips}>
                {STILE.map((x) => (
                  <Chip key={x} text={x} aktiv={stile.includes(x)} onPress={() => setStile(stile.includes(x) ? stile.filter((y) => y !== x) : [...stile, x])} />
                ))}
              </View>
            </Feld>
            <Feld titel="Extras (mehrere möglich)">
              <View style={styles.chips}>
                {EXTRAS.map((x) => (
                  <Chip key={x} text={x} aktiv={extras.includes(x)} onPress={() => setExtras(extras.includes(x) ? extras.filter((y) => y !== x) : [...extras, x])} />
                ))}
              </View>
            </Feld>
          </>
        )}

        {istKleid ? (
          groessenBlock
        ) : istSchuh ? (
          <>
            <Auswahl fehlt={rot(!schuh.groesseEU)} titel="Schuhgröße (EU) *" optionen={SCHUHGROESSEN} gewaehlt={schuh.groesseEU} text={(g) => schuhGroesseText(g).replace('EU ', '')}
              waehlen={(g) => setSchuh({ ...schuh, groesseEU: g })} />
            <Auswahl fehlt={rot(!schuh.modell)} titel="Schuhart / Modell *" optionen={SCHUH_MODELLE} gewaehlt={schuh.modell} waehlen={(x) => setSchuh({ ...schuh, modell: x })} />
            <Auswahl fehlt={rot(!schuh.absatzhoehe)} titel="Absatzhöhe *" optionen={ABSATZHOEHEN} gewaehlt={schuh.absatzhoehe} waehlen={(x) => setSchuh({ ...schuh, absatzhoehe: x })} />
            <Auswahl fehlt={rot(!schuh.absatzform)} titel="Absatzform *" optionen={ABSATZFORMEN} gewaehlt={schuh.absatzform} waehlen={(x) => setSchuh({ ...schuh, absatzform: x })} />
            <MehrfachAuswahl fehlt={rot(!schuh.materialien?.length)} titel="Material * (mehrere möglich)" optionen={SCHUH_MATERIALIEN} gewaehlt={schuh.materialien ?? []}
              aendern={(l) => setSchuh({ ...schuh, materialien: l })} />
            <Auswahl fehlt={rot(!schuh.passform)} titel="Passform *" optionen={PASSFORMEN} gewaehlt={schuh.passform} waehlen={(x) => setSchuh({ ...schuh, passform: x })} />
            <Auswahl fehlt={rot(!schuh.spitze)} titel="Schuhspitze *" optionen={SCHUHSPITZEN} gewaehlt={schuh.spitze} waehlen={(x) => setSchuh({ ...schuh, spitze: x })} />
            <MehrfachAuswahl titel="Verzierung (mehrere möglich)" optionen={VERZIERUNGEN} gewaehlt={schuh.verzierungen ?? []}
              aendern={(l) => setSchuh({ ...schuh, verzierungen: l })} />
            <MehrfachAuswahl fehlt={rot(!schuh.stile?.length)} titel="Stil * (mehrere möglich)" optionen={SCHUH_STILE} gewaehlt={schuh.stile ?? []}
              aendern={(l) => setSchuh({ ...schuh, stile: l })} />
          </>
        ) : istSchmuck ? (
          <>
            <Auswahl fehlt={rot(!schmuck.umfang)} titel="Einzelstück oder Set *" optionen={SCHMUCK_UMFAENGE} gewaehlt={schmuck.umfang} waehlen={(x) => setSchmuck({ ...schmuck, umfang: x })} />
            {kategorie === 'Schmuck' ? (
              SCHMUCK_ARTEN_GRUPPEN.map((g) => (
                <Auswahl key={g.gruppe} titel={g.gruppe} optionen={g.arten} gewaehlt={schmuck.art as (typeof g.arten)[number]}
                  waehlen={(x) => setSchmuck({ ...schmuck, art: x })} />
              ))
            ) : (
              <Auswahl fehlt={rot(!schmuck.art)} titel="Art des Accessoires *" optionen={ACCESSOIRE_ARTEN} gewaehlt={schmuck.art as (typeof ACCESSOIRE_ARTEN)[number]}
                waehlen={(x) => setSchmuck({ ...schmuck, art: x })} />
            )}
            {istKleidungsAcc ? (
              groessenBlock
            ) : (
              <>
                <MehrfachAuswahl fehlt={rot(!schmuck.farben?.length)} titel="Farbe * (mehrere möglich)" optionen={SCHMUCK_FARBEN} gewaehlt={schmuck.farben ?? []}
                  aendern={(l) => setSchmuck({ ...schmuck, farben: l })} />
                <MehrfachAuswahl titel="Material (mehrere möglich)" optionen={SCHMUCK_MATERIALIEN} gewaehlt={schmuck.materialien ?? []}
                  aendern={(l) => setSchmuck({ ...schmuck, materialien: l })} />
              </>
            )}
            <MehrfachAuswahl fehlt={rot(!schmuck.stile?.length)} titel="Stil * (mehrere möglich)" optionen={SCHMUCK_STILE} gewaehlt={schmuck.stile ?? []}
              aendern={(l) => setSchmuck({ ...schmuck, stile: l })} />
          </>
        ) : istSchleier ? (
          <>
            <Auswahl fehlt={rot(!schleier.laenge)} titel="Schleierlänge *" optionen={SCHLEIER_LAENGEN} gewaehlt={schleier.laenge} waehlen={(x) => setSchleier({ ...schleier, laenge: x })} />
            <Feld titel="Länge in cm (freiwillig)">
              <Eingabe wert={schleierCm} aendern={setSchleierCm} platzhalter="z. B. 300" zahl />
            </Feld>
            <Auswahl fehlt={rot(!schleier.form)} titel="Schleierform / Schnitt *" optionen={SCHLEIER_FORMEN} gewaehlt={schleier.form} waehlen={(x) => setSchleier({ ...schleier, form: x })} />
            <Auswahl fehlt={rot(!schleier.farbe)} titel="Farbe *" optionen={SCHLEIER_FARBEN} gewaehlt={schleier.farbe} waehlen={(x) => setSchleier({ ...schleier, farbe: x })} />
            <MehrfachAuswahl titel="Material (mehrere möglich)" optionen={SCHLEIER_MATERIALIEN} gewaehlt={schleier.materialien ?? []}
              aendern={(l) => setSchleier({ ...schleier, materialien: l })} />
            <MehrfachAuswahl titel="Verzierung (mehrere möglich)" optionen={SCHLEIER_VERZIERUNGEN} gewaehlt={schleier.verzierungen ?? []}
              aendern={(l) => setSchleier({ ...schleier, verzierungen: l })} />
            <MehrfachAuswahl fehlt={rot(!schleier.stile?.length)} titel="Stil * (mehrere möglich)" optionen={SCHLEIER_STILE} gewaehlt={schleier.stile ?? []}
              aendern={(l) => setSchleier({ ...schleier, stile: l })} />
          </>
        ) : null}

        {mitFarbe && <Auswahl fehlt={rot(!farbton)} titel="Farbe *" optionen={FARBTOENE} gewaehlt={farbton ?? undefined} waehlen={setFarbton} />}

        {istKleid && (
          <Feld titel="Maße in cm (nach Änderungsschneiderei) (empfohlen)">
            <View style={styles.reihe}>
              {(['brust', 'taille', 'huefte', 'laenge'] as const).map((k) => (
                <View key={k} style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.klein}>{{ brust: 'Brust', taille: 'Taille', huefte: 'Hüfte', laenge: 'Länge' }[k]}</Text>
                  <Eingabe wert={masse[k]} aendern={(t) => setMasse({ ...masse, [k]: t })} platzhalter="cm" zahl />
                </View>
              ))}
            </View>
          </Feld>
        )}

        {(istKleid || istKleidungsAcc) && (
        <Feld titel="Materialzusammensetzung (empfohlen)" fehlt={rot(material.some((m) => m.name.trim()) && summe !== 100)} rechts={`${summe} %`} rechtsFarbe={summe === 100 ? farben.salbeiText : farben.warnung}>
          {material.map((m, i) => (
            <View key={i} style={styles.reihe}>
              <View style={{ flex: 1 }}>
                <Eingabe
                  wert={m.name}
                  aendern={(t) => setMaterial(material.map((x, j) => (j === i ? { ...x, name: t } : x)))}
                  platzhalter="z. B. Seide"
                />
              </View>
              <View style={{ width: 80 }}>
                <Eingabe
                  wert={m.anteil}
                  aendern={(t) => setMaterial(material.map((x, j) => (j === i ? { ...x, anteil: t } : x)))}
                  platzhalter="%"
                  zahl
                />
              </View>
            </View>
          ))}
          <Pressable onPress={() => setMaterial([...material, { name: '', anteil: '' }])} style={styles.link}>
            <Text style={styles.linkText}>+ Material hinzufügen</Text>
          </Pressable>
        </Feld>
        )}

        <Feld titel="Kollektionsjahr (optional)">
          <Eingabe wert={kollektion} aendern={setKollektion} platzhalter="z. B. 2023" zahl />
        </Feld>

        <Feld titel="Zustand *" fehlt={rot(!zustand)}>
          <View style={styles.chips}>
            {ZUSTAENDE.map((z) => (
              <Chip key={z} text={z} aktiv={zustand === z} onPress={() => setZustand(z)} />
            ))}
          </View>
        </Feld>

        {mitReinigung && (
          <Feld fehlt={rot(gereinigt === null)} titel={istKleid ? 'Wurde das Kleid nach dem Tragen professionell gereinigt? *' : 'Wurde der Schleier nach dem Tragen professionell gereinigt? *'}>
            <View style={styles.chips}>
              <Chip text="Ja" aktiv={gereinigt === true} onPress={() => setGereinigt(true)} />
              <Chip text="Nein" aktiv={gereinigt === false} onPress={() => setGereinigt(false)} />
            </View>
          </Feld>
        )}

        {mitAnprobeVorOrt && (
          <Pressable
            style={[styles.booster, anprobeVorOrt && styles.anprobeAktiv]}
            onPress={() => setAnprobeVorOrt(!anprobeVorOrt)}
            accessibilityRole="switch"
            accessibilityState={{ checked: anprobeVorOrt }}
          >
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.titel}>Anprobe vor dem Kauf (optional)</Text>
              <Text style={styles.boosterText}>
                {istKleid
                  ? 'Darf die zukünftige Braut das Kleid vor dem Kauf anprobieren?'
                  : 'Darf die zukünftige Braut den Artikel vor dem Kauf anprobieren?'}{' '}
                Ort und Zeit macht ihr gemeinsam im Chat aus.
              </Text>
            </View>
            <View style={[styles.schalter, anprobeVorOrt && styles.schalterRosa]}>
              <View style={[styles.schalterKnopf, anprobeVorOrt && { alignSelf: 'flex-end' }]} />
            </View>
          </Pressable>
        )}

        <Feld titel="Beschreibung">
          <TextInput
            value={beschreibung}
            onChangeText={setBeschreibung}
            placeholder={
              istKleid
                ? 'Erwähne Besonderheiten: Hat das Kleid eingenähte Cups? Wurde etwas verändert oder hinzugefügt?'
                : 'Erwähne Besonderheiten: Wurde etwas verändert oder hinzugefügt?'
            }
            placeholderTextColor={farben.grau}
            multiline
            style={[styles.eingabe, { height: 120, paddingTop: 12, textAlignVertical: 'top' }]}
          />
        </Feld>

        <View style={styles.hinweis}>
          <Text style={styles.hinweisText}>
            Käuferinnen sehen deinen Artikel, wenn er in ihrem gewählten Umkreis liegt (höchstens {MAX_UMKREIS_KM} km). Deine genaue Adresse bleibt verborgen.
          </Text>
        </View>

        <Feld titel="Wo kann man den Artikel ansehen? *" fehlt={rot(!ort)}>
          <Text style={styles.klein}>Nur die Stadt, keine Adresse. Danach berechnet die App die Entfernung für Käuferinnen.</Text>
          <OrtAuswahl orte={ALLE_ORTE} wert={ort} aendern={(o) => { setOrtAngefasst(true); setOrt(o); }} />
        </Feld>

        <Feld titel="Preis in € *" fehlt={rot(!(Number(preis) > 0))}>
          <Eingabe wert={preis} aendern={setPreis} platzhalter="z. B. 890" zahl />
        </Feld>

        {bearbeiten && istGeboostet(bearbeiten) ? (
          <View style={[styles.booster, styles.boosterAktiv]}>
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={styles.boosterTitel}>🚀 Boost läuft</Text>
              <Text style={styles.boosterText}>
                Bis {new Date(bearbeiten.boostBis!).toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })} steht dein Artikel ganz oben bei den Käuferinnen.
              </Text>
            </View>
          </View>
        ) : (
        <Pressable
          style={[styles.booster, booster && styles.boosterAktiv]}
          onPress={() => setBooster(!booster)}
          accessibilityRole="switch"
          accessibilityState={{ checked: booster }}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <Text style={styles.boosterTitel}>✨ Booster (optional)</Text>
            <Text style={styles.boosterText}>
              {bearbeiten ? 'Dein Artikel bleibt kostenlos online.' : 'Das Einstellen deines Artikels ist kostenlos.'} Wenn du möchtest, kannst du ihn zusätzlich boosten: {preisZahl > 0 ? `Für ${euro(boosterPreis(preisZahl))}` : 'Gegen eine kleine Gebühr'} erscheint er {BOOSTER_TAGE} Tage lang ganz oben bei den Käuferinnen und bekommt das Etikett „🚀 Boost“.
            </Text>
          </View>
          <View style={[styles.schalter, booster && styles.schalterAn]}>
            <View style={[styles.schalterKnopf, booster && { alignSelf: 'flex-end' }]} />
          </View>
        </Pressable>
        )}

        {fehlerListe.length > 0 && (
          <View style={styles.fehler}>
            <Text style={styles.fehlerTitel}>Bitte fülle alle Pflichtfelder (mit * markiert) aus.</Text>
            <Text style={styles.fehlerText}>Es fehlt noch: {fehlerListe.join(', ')}</Text>
          </View>
        )}
        <Pressable style={[styles.knopf, speichert && { opacity: 0.7 }]} onPress={einstellen} disabled={speichert}>
          {speichert ? (
            <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
              <ActivityIndicator color={farben.weiss} />
              <Text style={styles.knopfText}>{bearbeiten ? 'Wird gespeichert …' : 'Fotos werden hochgeladen …'}</Text>
            </View>
          ) : (
            <Text style={styles.knopfText}>{bearbeiten ? 'Änderungen speichern' : 'Artikel einstellen'}</Text>
          )}
        </Pressable>
        {bearbeiten && (
          <Pressable
            style={styles.loeschen}
            disabled={speichert}
            onPress={() =>
              Alert.alert('Anzeige wirklich löschen?', 'Die Anzeige und ihre Fotos werden endgültig gelöscht. Das kann nicht rückgängig gemacht werden.', [
                { text: 'Abbrechen', style: 'cancel' },
                {
                  text: 'Löschen',
                  style: 'destructive',
                  onPress: async () => {
                    setSpeichert(true);
                    const f = await artikelLoeschen(bearbeiten.id);
                    setSpeichert(false);
                    if (f) return Alert.alert('Das hat leider nicht geklappt', f);
                    router.dismissAll();
                    router.navigate('/profil');
                  },
                },
              ])
            }
          >
            <Text style={styles.loeschenText}>Anzeige löschen</Text>
          </Pressable>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function Feld(props: { titel: string; fehlt?: boolean; rechts?: string; rechtsFarbe?: string; children: React.ReactNode }) {
  return (
    <View style={{ gap: 8 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        {/* Fehlt ein Pflichtfeld, wird der Titel dezent rot */}
        <Text style={[styles.titel, { flexShrink: 1 }, props.fehlt && { color: farben.warnung }]}>{props.titel}</Text>
        {props.rechts && <Text style={[styles.titel, { color: props.rechtsFarbe }]}>{props.rechts}</Text>}
      </View>
      {props.children}
    </View>
  );
}

/** Einfachauswahl als Chips: genau eine Option */
function Auswahl<T extends string | number>(props: { titel: string; fehlt?: boolean; optionen: readonly T[]; gewaehlt?: T; waehlen: (x: T) => void; text?: (x: T) => string }) {
  return (
    <Feld titel={props.titel} fehlt={props.fehlt}>
      <View style={styles.chips}>
        {props.optionen.map((o) => (
          <Chip key={String(o)} text={props.text ? props.text(o) : String(o)} aktiv={props.gewaehlt === o} onPress={() => props.waehlen(o)} />
        ))}
      </View>
    </Feld>
  );
}

/** Mehrfachauswahl als Chips */
function MehrfachAuswahl<T extends string>(props: { titel: string; fehlt?: boolean; optionen: readonly T[]; gewaehlt: T[]; aendern: (l: T[]) => void }) {
  return (
    <Feld titel={props.titel} fehlt={props.fehlt}>
      <View style={styles.chips}>
        {props.optionen.map((o) => (
          <Chip
            key={o}
            text={o}
            aktiv={props.gewaehlt.includes(o)}
            onPress={() => props.aendern(props.gewaehlt.includes(o) ? props.gewaehlt.filter((x) => x !== o) : [...props.gewaehlt, o])}
          />
        ))}
      </View>
    </Feld>
  );
}

function Eingabe(props: { wert: string; aendern: (t: string) => void; platzhalter: string; zahl?: boolean }) {
  return (
    <TextInput
      value={props.wert}
      onChangeText={props.aendern}
      placeholder={props.platzhalter}
      placeholderTextColor={farben.grau}
      keyboardType={props.zahl ? 'number-pad' : 'default'}
      style={styles.eingabe}
    />
  );
}

const styles = StyleSheet.create({
  loeschen: { alignItems: 'center', paddingVertical: 14 },
  loeschenText: { color: farben.warnung, fontSize: 15, fontFamily: schrift.textMittel },
  anmeldenBox: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28, gap: 14, paddingBottom: PLATZ_FUER_LEISTE },
  anmeldenTitel: { fontFamily: schrift.titel, fontSize: 27, lineHeight: 32, color: farben.bordeaux, textAlign: 'center' },
  anmeldenText: { fontFamily: schrift.text, fontSize: 15, lineHeight: 22, color: farben.text, textAlign: 'center', marginBottom: 6 },
  setTeil: { gap: 10, padding: 12, borderRadius: 14, backgroundColor: farben.goldHell },
  booster: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14, borderRadius: 16,
    backgroundColor: farben.weiss, borderWidth: 1.5, borderColor: farben.linie,
  },
  boosterAktiv: { borderColor: farben.gold, backgroundColor: farben.goldHell },
  boosterTitel: { fontFamily: schrift.titel, fontSize: 20, color: farben.text },
  boosterText: { fontSize: 13, lineHeight: 18, color: farben.grau },
  schalter: { width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: farben.linie },
  schalterAn: { backgroundColor: farben.gold },
  schalterRosa: { backgroundColor: farben.bordeaux },
  anprobeAktiv: { borderColor: farben.bordeaux, backgroundColor: farben.bordeauxHell },
  schalterKnopf: { width: 24, height: 24, borderRadius: 12, backgroundColor: farben.weiss },
  fehler: { backgroundColor: '#FDECEC', borderColor: '#D64545', borderWidth: 1, borderRadius: 12, padding: 12, gap: 4 },
  fehlerTitel: { color: '#C62828', fontSize: 14, fontWeight: '600' },
  fehlerText: { color: '#C62828', fontSize: 13, lineHeight: 18 },
  seite: { flex: 1, backgroundColor: farben.hintergrund },
  inhalt: { padding: 20, gap: 22, paddingBottom: PLATZ_FUER_LEISTE },
  ueberschrift: { fontSize: 20, fontWeight: '600', color: farben.text, fontFamily: schrift.titel },
  titel: { fontSize: 15, fontWeight: '600', color: farben.text },
  klein: { fontSize: 12, color: farben.grau },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  reihe: { flexDirection: 'row', gap: 8 },
  eingabe: {
    minHeight: 46, borderWidth: 1, borderColor: farben.linie, borderRadius: 12, paddingHorizontal: 12,
    backgroundColor: farben.weiss, fontSize: 15, color: farben.text,
  },
  hinweis: { backgroundColor: farben.salbeiHell, borderRadius: 12, padding: 12 },
  hinweisGold: { backgroundColor: farben.goldHell, borderRadius: 12, padding: 12 },
  hinweisText: { color: farben.salbeiText, fontSize: 13, lineHeight: 18 },
  link: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  linkText: { color: farben.bordeaux, fontWeight: '600', fontSize: 15 },
  knopf: { height: 52, borderRadius: 14, backgroundColor: farben.bordeaux, alignItems: 'center', justifyContent: 'center' },
  knopfText: { color: farben.weiss, fontSize: 16, fontWeight: '600' },
});
