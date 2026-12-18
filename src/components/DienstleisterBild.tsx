// Titelbild für eine Dienstleister-Anzeige. Mit echtem Foto, sonst eine Zeichnung passend zur Art.
import { Image, StyleSheet, View } from 'react-native';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { DienstleisterArt } from '../dienstleister';
import { farben } from '../theme';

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
  }
}

export function DienstleisterBild({ art, uri }: { art: DienstleisterArt; uri?: string }) {
  return (
    <View style={[styles.bild, { backgroundColor: HINTERGRUND[art] }]}>
      {uri ? (
        <Image source={{ uri }} style={StyleSheet.absoluteFill} />
      ) : (
        <Svg width={120} height={110} viewBox="0 0 120 110">
          <Zeichnung art={art} />
        </Svg>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  bild: { height: 180, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
});
