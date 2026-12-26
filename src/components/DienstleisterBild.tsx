// Titelbild für eine Dienstleister-Anzeige. Mit echtem Foto, sonst eine Zeichnung passend zur Art.
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { DienstleisterArt } from '../dienstleister';
import { farben, schrift } from '../theme';

const HINTERGRUND: Record<DienstleisterArt, string> = {
  'Foto & Video': '#F3EDEE',
  Juweliere: '#F5EFE6',
  Hochzeitsplanung: '#F9E9EF',
  Floristik: '#EEF2EA',
  Dekoration: '#F7F3EC',
  Catering: '#F5EFE6',
  Hochzeitstorte: '#F9E9EF',
  'Musik/DJ/Band': '#F3EDEE',
  Diverses: '#F7F3EC',
  Locations: '#EEF0F3',
  Trauung: '#F7F3EC',
  Brautstyling: '#F9E9EF',
  Schneiderei: '#F5EFE6',
};

function Zeichnung({ art }: { art: DienstleisterArt }) {
  const s = { stroke: farben.gold, strokeWidth: 2.5, fill: 'none', strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const };
  switch (art) {
    case 'Foto & Video':
      return (<><Path d="M20 34h16l6-9h36l6 9h16a4 4 0 0 1 4 4v42a4 4 0 0 1-4 4H20a4 4 0 0 1-4-4V38a4 4 0 0 1 4-4z" {...s} /><Circle cx={60} cy={58} r={16} {...s} /><Circle cx={60} cy={58} r={8} {...s} /></>);
    case 'Juweliere':
      return (<><Circle cx={48} cy={64} r={20} {...s} /><Circle cx={72} cy={64} r={20} {...s} /><Path d="M66 38l6-10 6 10-6 6z" {...s} /></>);
    case 'Hochzeitsplanung':
      return (<><Rect x={30} y={22} width={60} height={72} rx={6} {...s} /><Path d="M46 22v-6h28v6" {...s} /><Path d="M42 44h36M42 58h36M42 72h22" {...s} /><Path d="M80 74c0-4 6-4 6 0 0 4-6 8-6 8s-6-4-6-8c0-4 6-4 6 0" {...s} /></>);
    case 'Floristik':
      return (<><Circle cx={60} cy={36} r={10} {...s} /><Circle cx={44} cy={46} r={10} {...s} /><Circle cx={76} cy={46} r={10} {...s} /><Circle cx={60} cy={54} r={10} {...s} /><Path d="M54 64l-8 30M60 64v30M66 64l8 30M46 84h28" {...s} /></>);
    case 'Dekoration':
      return (<><Path d="M30 94V50a30 30 0 0 1 60 0v44" {...s} /><Path d="M38 94V52a22 22 0 0 1 44 0v42" {...s} /><Circle cx={30} cy={50} r={4} {...s} /><Circle cx={90} cy={50} r={4} {...s} /><Circle cx={60} cy={20} r={4} {...s} /></>);
    case 'Catering':
      return (<><Circle cx={60} cy={60} r={26} {...s} /><Circle cx={60} cy={60} r={16} {...s} /><Path d="M22 34v20a5 5 0 0 0 10 0V34M27 54v34M94 34c-6 4-8 14-8 22h8v32" {...s} /></>);
    case 'Hochzeitstorte':
      return (<><Rect x={30} y={70} width={60} height={22} rx={3} {...s} /><Rect x={38} y={50} width={44} height={20} rx={3} {...s} /><Rect x={46} y={32} width={28} height={18} rx={3} {...s} /><Path d="M60 32v-8M56 20c0-3 4-3 4 0 0-3 4-3 4 0 0 3-4 6-4 6s-4-3-4-6" {...s} /></>);
    case 'Musik/DJ/Band':
      return (<><Path d="M48 82V30l40-8v52" {...s} /><Circle cx={40} cy={82} r={9} {...s} /><Circle cx={80} cy={74} r={9} {...s} /><Path d="M48 42l40-8" {...s} /></>);
    case 'Diverses':
      return (<><Rect x={26} y={40} width={68} height={44} rx={6} {...s} /><Path d="M44 40v-8a6 6 0 0 1 6-6h20a6 6 0 0 1 6 6v8M26 58h68" {...s} /><Circle cx={60} cy={58} r={5} {...s} /></>);
    case 'Locations':
      return (<><Path d="M24 94V54l12-8v-12h8v6l16-12 16 12v-6h8v12l12 8v40z" {...s} /><Path d="M52 94V74a8 8 0 0 1 16 0v20" {...s} /><Path d="M34 64h8M78 64h8" {...s} /></>);
    case 'Trauung':
      return (<><Path d="M60 14v14M53 21h14" {...s} /><Path d="M36 94V54l24-22 24 22v40z" {...s} /><Path d="M52 94V76a8 8 0 0 1 16 0v18" {...s} /><Circle cx={60} cy={56} r={6} {...s} /></>);
    case 'Schneiderei':
      // Schere und Nadel mit Faden
      return (<><Circle cx={36} cy={78} r={10} {...s} /><Circle cx={60} cy={84} r={10} {...s} /><Path d="M43 71 86 24M53 76 92 34" {...s} /><Path d="M82 92 98 40" {...s} /><Path d="M98 40q-10 10-2 18t-20 18" {...s} /></>);
    case 'Brautstyling':
      return (<><Path d="M60 18c-16 0-26 12-26 28s10 28 26 28 26-12 26-28-10-28-26-28z" {...s} /><Path d="M60 74v14M46 94h28" {...s} /><Path d="M72 34c4 3 6 8 6 12" {...s} /><Path d="M90 60l10-10M94 66l10-10M86 54l10-10" {...s} /></>);
  }
}

/** Mehrere Fotos zum Wischen, mit Fotozähler */
function FotoStreifen({ fotos }: { fotos: string[] }) {
  const [breite, setBreite] = useState(0);
  const [seite, setSeite] = useState(0);
  return (
    <View style={StyleSheet.absoluteFill} onLayout={(e) => setBreite(e.nativeEvent.layout.width)}>
      <ScrollView
        horizontal
        pagingEnabled
        nestedScrollEnabled
        showsHorizontalScrollIndicator={false}
        onMomentumScrollEnd={(e) => breite > 0 && setSeite(Math.round(e.nativeEvent.contentOffset.x / breite))}
      >
        {fotos.map((uri, i) => (
          // Erst laden, wenn das Foto gleich an der Reihe ist
          <View key={uri} style={{ width: breite, height: '100%' }}>
            {i <= seite + 1 && <Image source={{ uri }} style={StyleSheet.absoluteFill} />}
          </View>
        ))}
      </ScrollView>
      <Text style={styles.platzhalter}>{seite + 1} / {fotos.length}</Text>
    </View>
  );
}

/** groesse: für kleine quadratische Vorschaubilder (z. B. in Mappen), sonst volle Breite. weitere: Fotos zum Weiterwischen */
export function DienstleisterBild({ art, uri, weitere, groesse }: { art: DienstleisterArt; uri?: string; weitere?: string[]; groesse?: number }) {
  const klein = groesse !== undefined;
  const fotos = [uri, ...(weitere ?? [])].filter((f): f is string => !!f);
  return (
    <View style={[styles.bild, { backgroundColor: HINTERGRUND[art] }, klein && { width: groesse, height: groesse, borderRadius: 10 }]}>
      {fotos.length > 1 && !klein ? (
        <FotoStreifen fotos={fotos} />
      ) : fotos.length > 0 ? (
        <Image source={{ uri: fotos[0] }} style={StyleSheet.absoluteFill} />
      ) : (
        <>
          <Svg width={klein ? groesse * 0.7 : 120} height={klein ? groesse * 0.65 : 110} viewBox="0 0 120 110">
            <Zeichnung art={art} />
          </Svg>
          {/* Deutlich machen, dass das kein echtes Foto des Betriebs ist */}
          {!klein && <Text style={styles.platzhalter}>Platzhalter</Text>}
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bild: { height: 180, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  platzhalter: {
    position: 'absolute', right: 10, bottom: 10, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.85)', fontSize: 10, color: farben.grau, fontFamily: schrift.textMittel,
    textTransform: 'uppercase', letterSpacing: 0.5, overflow: 'hidden',
  },
});
