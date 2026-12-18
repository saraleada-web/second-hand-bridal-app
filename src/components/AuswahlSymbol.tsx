// Kleine Symbole in den Auswahl-Knöpfen (Filter und Verkaufen):
// Farben als Farbtupfer, Stoffe als runde Textur, Schuhspitze und Absatz als feine Linien,
// der Schnitt des Kleides als filigranes Kleid im Stil des Logos. Beim Schleier bewusst keine Symbole.
// Alles selbst gezeichnet, keine fremden Fotos. Ein Symbol wird über den Text des Knopfs gefunden.
import Svg, { Circle, ClipPath, Defs, G, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { farben } from '../theme';

const GROESSE = 22;

// ---------- Farben ----------
const FARBEN: Record<string, string> = {
  'Weiß': '#FFFFFF', 'Reinweiß': '#FFFFFF', 'Offwhite': '#F8F5EE', 'Ivory / Elfenbein': '#F4ECDC', 'Creme': '#EFE3C8',
  'Champagner': '#E6D2AE', 'Nude': '#E2C0A6', 'Beige': '#D8C2A0', 'Rosé': '#F0C8D0', 'Blush / Rosé': '#F0C8D0',
  'Schwarz': '#1E1418', 'Perlmutt': '#EEE6E2', 'Weißgold-Optik': '#E6E3DA',
};
const METALLE: Record<string, [string, string]> = {
  'Gold': ['#E8CF8E', '#B48A3E'], 'Roségold': ['#F1C3B1', '#C58471'], 'Silber': ['#F2F2F4', '#A9A9B0'],
};
const BUNT = ['Bunt', 'Mehrfarbig'];

// ---------- Stoffe / Materialien (runde Texturen) ----------
type Textur = 'satin' | 'tuell' | 'netz' | 'spitze' | 'perlen' | 'glitzer' | 'samt' | 'leder' | 'velours' | 'textil';
const TEXTUREN: Record<string, Textur> = {
  'Satin': 'satin', 'Seidentüll': 'tuell', 'Feintüll': 'tuell', 'Soft-Tüll': 'tuell', 'Illusionstüll': 'tuell', 'Organza': 'tuell',
  'Mesh / Netzstoff': 'netz', 'Netzstoff': 'netz',
  'Spitze': 'spitze', 'Spitzenkante': 'spitze',
  'Perlen': 'perlen', 'Süßwasserperlen': 'perlen',
  'Glitzer': 'glitzer', 'Glitzerstoff': 'glitzer', 'Strass': 'glitzer', 'Strass / Kristalle': 'glitzer', 'Kristall': 'glitzer', 'Zirkonia': 'glitzer',
  'Samt': 'samt', 'Leder': 'leder', 'Kunstleder': 'leder', 'Veloursleder': 'velours', 'Textil': 'textil',
};

// ---------- Linien-Symbole ----------
const LINIEN: Record<string, string[]> = {
  // Schuhspitze (von oben gesehen)
  'Spitz': ['M7 22C7 13 9 7 12 2c3 5 5 11 5 20'],
  'Rund': ['M7 22V10a5 5 0 0 1 10 0v12'],
  'Eckig': ['M7 22V6.5Q7 4 9.5 4h5Q17 4 17 6.5V22'],
  'Offen': ['M7 22V10a5 5 0 0 1 10 0v12', 'M7 9.5h10M7 14h10'],
  'Peep-Toe': ['M7 22V10a5 5 0 0 1 3.2-4.7M13.8 5.3A5 5 0 0 1 17 10v12', 'M10.2 5.3a1.9 1.9 0 0 0 3.6 0'],
  // Absatzform (von der Seite)
  'Stiletto': ['M3 7q6 2 10 10l8 .6q1.4 1.2 0 2.4h-9q-3-6-7.5-9', 'M3.5 7.5l1 13.5'],
  'Blockabsatz': ['M3 8q6 2 10 9l8 .6q1.4 1.2 0 2.4h-9q-3-6-6-8', 'M3 8v13h3.5v-9'],
  'Kitten Heel': ['M3 12q7 1 10 6h8q1.4 1.2 0 2.4h-9q-3-4-7-5', 'M3.5 12.5l1 8h1.2'],
  'Keilabsatz': ['M3 8q6 2 10 9l8 .6q1.4 1.2 0 2.4H3z'],
  'Plateau': ['M3 7q6 2 10 7l8 .6q1.4 1 0 2H21v3.4h-9V17', 'M3 7v13h3.5v-8'],
  'Flach': ['M2.5 17q.5-3 5.5-3 6 0 12 2 2 1 1 3H3.5q-1 0-1-2z'],
};

// ---------- Schnitt des Kleides: filigran wie das Kleid im Logo (gleiche Koordinaten wie im Logo) ----------
/** Mieder mit Herzausschnitt, von der linken Taille über den Ausschnitt zur rechten Taille */
const MIEDER_LOGO = 'M33 36 C32.5 30 30 24 29 15 C31 11.5 37.5 11.5 40 17 C42.5 11.5 49 11.5 51 15 C50 24 47.5 30 47 36';
const MIEDER_EMPIRE = 'M34 28 C33 24 30.5 19 29 15 C31 11.5 37.5 11.5 40 17 C42.5 11.5 49 11.5 51 15 C49.5 19 47 24 46 28';
/** Wellen-Saum von rechts nach links, wie im Logo */
function saum(rechts: number, links: number, y: number) {
  const n = Math.max(2, Math.round((rechts - links) / 12));
  const schritt = (rechts - links) / n;
  let d = '';
  for (let i = 0; i < n; i++) {
    d += ` Q${(rechts - schritt * (i + 0.5)).toFixed(1)} ${y - 4} ${(rechts - schritt * (i + 1)).toFixed(1)} ${y}`;
  }
  return d;
}
type Kleid = { umriss: string; linien: string[] };
const kleid = (mieder: string, rechts: string, sr: number, sl: number, y: number, links: string, linien: string[]): Kleid => ({
  umriss: `${mieder} ${rechts}${saum(sr, sl, y)} ${links} Z`,
  linien,
});
const TAILLE = 'M33 36 Q40 38.5 47 36';
const KLEIDER: Record<string, Kleid> = {
  'A-Linie': kleid(MIEDER_LOGO, 'C60 44 72 70 77 111', 77, 3, 111, 'C8 70 20 44 33 36', [TAILLE, 'M37 38 Q33 70 26 111 M43 38 Q47 70 54 111']),
  'Prinzessinnenkleid': kleid(MIEDER_LOGO, 'C66 40 80 72 79 110', 79, 1, 110, 'C0 72 14 40 33 36', [TAILLE, 'M10 70 Q40 78 70 70', 'M36 38 Q28 74 22 110 M44 38 Q52 74 58 110']),
  'Meerjungfrau (Mermaid)': kleid(MIEDER_LOGO, 'C50 55 52 75 47 86 C53 96 62 104 68 111', 68, 12, 111, 'C18 104 27 96 33 86 C28 75 30 55 33 36', [TAILLE, 'M33 86 Q40 89 47 86']),
  'Fit and Flare': kleid(MIEDER_LOGO, 'C50 48 50 58 48 66 C58 80 68 95 72 111', 72, 8, 111, 'C12 95 22 80 32 66 C30 58 30 48 33 36', [TAILLE, 'M32 66 Q40 69 48 66']),
  'Boho-Kleid': kleid(MIEDER_LOGO, 'C54 48 62 75 66 111', 66, 14, 111, 'C18 75 26 48 33 36', [TAILLE, 'M24 80 Q40 84 56 80', 'M20 96 Q40 100 60 96']),
  'Etui / gerade geschnitten': kleid(MIEDER_LOGO, 'C49 60 51 90 52 111', 52, 28, 111, 'C29 90 31 60 33 36', [TAILLE]),
  'Empire-Kleid': kleid(MIEDER_EMPIRE, 'C54 50 60 80 62 111', 62, 18, 111, 'C20 80 26 50 34 28', ['M34 28 Q40 30.5 46 28', 'M38 30 Q36 70 32 111 M42 30 Q44 70 48 111']),
  'Vintage-Kleid': kleid(MIEDER_LOGO, 'C58 44 68 66 71 92', 71, 9, 92, 'C12 66 22 44 33 36', [TAILLE, 'M37 38 Q33 64 28 92 M43 38 Q47 64 52 92']),
  'Standesamtkleid': kleid(MIEDER_LOGO, 'C54 44 60 58 62 76', 62, 18, 76, 'C20 58 26 44 33 36', [TAILLE]),
};

/** Gibt es für diesen Knopf-Text ein Symbol? */
export function hatSymbol(text: string) {
  return text in FARBEN || text in METALLE || BUNT.includes(text) || text in TEXTUREN || text in LINIEN || text in KLEIDER;
}

export function AuswahlSymbol({ text, aktiv }: { text: string; aktiv: boolean }) {
  const rand = aktiv ? 'rgba(255,255,255,0.9)' : farben.linie;

  if (text in FARBEN) {
    return (
      <Svg width={GROESSE} height={GROESSE} viewBox="0 0 24 24">
        <Circle cx={12} cy={12} r={10.5} fill={FARBEN[text]} stroke={rand} strokeWidth={1} />
      </Svg>
    );
  }

  if (text in METALLE) {
    const [hell, dunkel] = METALLE[text];
    return (
      <Svg width={GROESSE} height={GROESSE} viewBox="0 0 24 24">
        <Defs>
          <LinearGradient id="m" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor={hell} />
            <Stop offset="1" stopColor={dunkel} />
          </LinearGradient>
        </Defs>
        <Circle cx={12} cy={12} r={10.5} fill="url(#m)" stroke={rand} strokeWidth={1} />
      </Svg>
    );
  }

  if (BUNT.includes(text)) {
    const teile = ['#F0C8D0', '#E6D2AE', '#B8D0C4', '#C9C3E3'];
    return (
      <Svg width={GROESSE} height={GROESSE} viewBox="0 0 24 24">
        <Path d="M12 12V1.5A10.5 10.5 0 0 1 22.5 12z" fill={teile[0]} />
        <Path d="M12 12h10.5A10.5 10.5 0 0 1 12 22.5z" fill={teile[1]} />
        <Path d="M12 12v10.5A10.5 10.5 0 0 1 1.5 12z" fill={teile[2]} />
        <Path d="M12 12H1.5A10.5 10.5 0 0 1 12 1.5z" fill={teile[3]} />
        <Circle cx={12} cy={12} r={10.5} fill="none" stroke={rand} strokeWidth={1} />
      </Svg>
    );
  }

  if (text in TEXTUREN) {
    return (
      <Svg width={GROESSE} height={GROESSE} viewBox="0 0 24 24">
        <Defs>
          <ClipPath id="k"><Circle cx={12} cy={12} r={10.5} /></ClipPath>
          <LinearGradient id="glanz" x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0} />
            <Stop offset="0.5" stopColor="#FFFFFF" stopOpacity={0.9} />
            <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
          </LinearGradient>
          <RadialGradient id="samt" cx="0.35" cy="0.3" r="0.8">
            <Stop offset="0" stopColor="#E7D3CF" />
            <Stop offset="1" stopColor="#A9858A" />
          </RadialGradient>
        </Defs>
        <G clipPath="url(#k)">{textur(TEXTUREN[text])}</G>
        <Circle cx={12} cy={12} r={10.5} fill="none" stroke={rand} strokeWidth={1} />
      </Svg>
    );
  }

  if (text in KLEIDER) {
    const farbe = aktiv ? farben.weiss : farben.gold;
    const k = KLEIDER[text];
    return (
      <Svg width={26} height={26} viewBox="-16 2 112 112">
        <Path d={k.umriss} fill={farbe} fillOpacity={0.08} stroke={farbe} strokeWidth={3.6} strokeLinejoin="round" strokeLinecap="round" />
        {k.linien.map((d, i) => (
          <Path key={i} d={d} fill="none" stroke={farbe} strokeWidth={2.2} strokeOpacity={0.6} strokeLinecap="round" />
        ))}
      </Svg>
    );
  }

  if (text in LINIEN) {
    const farbe = aktiv ? farben.weiss : farben.gold;
    return (
      <Svg width={GROESSE} height={GROESSE} viewBox="0 0 24 24">
        {LINIEN[text].map((d, i) => (
          <Path key={i} d={d} fill="none" stroke={farbe} strokeWidth={1.4} strokeLinejoin="round" strokeLinecap="round" />
        ))}
      </Svg>
    );
  }
  return null;
}

function textur(t: Textur) {
  switch (t) {
    case 'satin':
      return (<><Rect width={24} height={24} fill="#EDE3D6" /><Path d="M-2 18C6 8 14 22 26 6v6C14 26 6 14-2 24z" fill="url(#glanz)" /></>);
    case 'tuell': {
      const linien = [];
      for (let i = -24; i < 24; i += 3) {
        linien.push(<Path key={'a' + i} d={`M${i} 0l24 24`} stroke="#C9BBAE" strokeWidth={0.5} />);
        linien.push(<Path key={'b' + i} d={`M${i + 24} 0l-24 24`} stroke="#C9BBAE" strokeWidth={0.5} />);
      }
      return (<><Rect width={24} height={24} fill="#F8F4EF" />{linien}<Path d="M0 15q6-6 12 0t12 0" stroke="#FFFFFF" strokeWidth={3} fill="none" opacity={0.8} /></>);
    }
    case 'netz': {
      const linien = [];
      for (let i = -24; i < 24; i += 5) {
        linien.push(<Path key={'a' + i} d={`M${i} 0l24 24`} stroke="#B9AA9C" strokeWidth={0.7} />);
        linien.push(<Path key={'b' + i} d={`M${i + 24} 0l-24 24`} stroke="#B9AA9C" strokeWidth={0.7} />);
      }
      return (<><Rect width={24} height={24} fill="#F3EEE8" />{linien}</>);
    }
    case 'spitze': {
      const blueten = [[7, 7], [17, 8], [12, 16], [4, 17], [20, 18]].map(([x, y], i) => (
        <G key={i}>
          {[0, 72, 144, 216, 288].map((w) => (
            <Circle key={w} cx={x + 2 * Math.cos((w * Math.PI) / 180)} cy={y + 2 * Math.sin((w * Math.PI) / 180)} r={1.3} fill="none" stroke="#BFAF9F" strokeWidth={0.6} />
          ))}
        </G>
      ));
      return (<><Rect width={24} height={24} fill="#F5F0E9" />{blueten}</>);
    }
    case 'perlen': {
      const perlen = [[6, 6], [13, 5], [19, 8], [5, 13], [11, 12], [17, 15], [8, 19], [15, 21], [21, 21], [2, 20]];
      return (<><Rect width={24} height={24} fill="#E6DDD1" />{perlen.map(([x, y], i) => (
        <G key={i}><Circle cx={x} cy={y} r={3} fill="#FBF8F3" stroke="#CFC3B4" strokeWidth={0.5} /><Circle cx={x - 1} cy={y - 1} r={0.8} fill="#FFFFFF" /></G>
      ))}</>);
    }
    case 'glitzer': {
      const punkte = [[6, 7, 1], [15, 5, 0.7], [19, 12, 1.1], [9, 14, 0.8], [14, 18, 1], [5, 19, 0.6], [12, 10, 0.5], [20, 19, 0.6]];
      return (<><Rect width={24} height={24} fill="#ECE8EF" />{punkte.map(([x, y, r], i) => (
        <Path key={i} d={`M${x} ${y - 2.5 * r}L${x + 0.6 * r} ${y - 0.6 * r} ${x + 2.5 * r} ${y} ${x + 0.6 * r} ${y + 0.6 * r} ${x} ${y + 2.5 * r} ${x - 0.6 * r} ${y + 0.6 * r} ${x - 2.5 * r} ${y} ${x - 0.6 * r} ${y - 0.6 * r}z`} fill="#FFFFFF" stroke="#C9BFD2" strokeWidth={0.3} />
      ))}</>);
    }
    case 'samt':
      return <Rect width={24} height={24} fill="url(#samt)" />;
    case 'leder':
      return (<><Rect width={24} height={24} fill="#E3D3C0" /><Circle cx={12} cy={12} r={8} fill="none" stroke="#B89C80" strokeWidth={0.7} strokeDasharray="1.5 1.5" /><Path d="M3 7q9-5 18 0" stroke="#FFFFFF" strokeWidth={1.5} fill="none" opacity={0.6} /></>);
    case 'velours': {
      const punkte = [];
      for (let x = 2; x < 24; x += 3) for (let y = 2; y < 24; y += 3) punkte.push(<Circle key={x + '-' + y} cx={x + ((y * 7) % 3) * 0.5} cy={y} r={0.5} fill="#B9A089" />);
      return (<><Rect width={24} height={24} fill="#DAC7B2" />{punkte}</>);
    }
    case 'textil': {
      const linien = [];
      for (let y = 2; y < 24; y += 2.5) linien.push(<Path key={y} d={`M0 ${y}h24`} stroke="#CDBFB0" strokeWidth={0.6} />);
      for (let x = 2; x < 24; x += 2.5) linien.push(<Path key={'x' + x} d={`M${x} 0v24`} stroke="#DDD2C5" strokeWidth={0.4} />);
      return (<><Rect width={24} height={24} fill="#F1EBE3" />{linien}</>);
    }
  }
}
