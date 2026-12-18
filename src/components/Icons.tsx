// Kleine Strich-Symbole (Icons) und Zeichnungen für die Artikelbilder.
import Svg, { Circle, Path } from 'react-native-svg';
import { Kategorie } from '../daten';

type IconProps = { farbe: string; groesse?: number; gefuellt?: boolean };

export function SucheIcon({ farbe, groesse = 22 }: IconProps) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke={farbe} strokeWidth={2}>
      <Circle cx={11} cy={11} r={7} />
      <Path d="M20 20l-4-4" />
    </Svg>
  );
}

export function PinIcon({ farbe, groesse = 22 }: IconProps) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke={farbe} strokeWidth={2}>
      <Path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z" />
      <Circle cx={12} cy={9} r={2.5} />
    </Svg>
  );
}

export function PlusIcon({ farbe, groesse = 22 }: IconProps) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke={farbe} strokeWidth={2}>
      <Circle cx={12} cy={12} r={9} />
      <Path d="M12 8v8M8 12h8" />
    </Svg>
  );
}

export function PersonIcon({ farbe, groesse = 22 }: IconProps) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke={farbe} strokeWidth={2}>
      <Circle cx={12} cy={8} r={4} />
      <Path d="M4 21c1-4 4-6 8-6s7 2 8 6" />
    </Svg>
  );
}

export function HerzIcon({ farbe, groesse = 18, gefuellt }: IconProps) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill={gefuellt ? farbe : 'none'} stroke={farbe} strokeWidth={2}>
      <Path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z" />
    </Svg>
  );
}

export function FilterIcon({ farbe, groesse = 20 }: IconProps) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke={farbe} strokeWidth={2}>
      <Path d="M4 6h16M7 12h10M10 18h4" />
    </Svg>
  );
}

/** Zeichnung für ein Artikelbild, bis echte Fotos kommen. */
export function ArtikelZeichnung({ kategorie, farbe, groesse = 120 }: { kategorie: Kategorie; farbe: string; groesse?: number }) {
  if (kategorie === 'Brautschuhe') {
    return (
      <Svg width={groesse} height={groesse * 0.7} viewBox="0 0 80 56" fill="none" stroke={farbe} strokeWidth={1.4}>
        <Path d="M6 40c10 0 20-3 28-10l12-14c3-3 7-2 8 2l4 16c1 5 6 8 14 8v6H50c-6 0-10-4-14-4-8 0-18 4-30 4z" />
        <Path d="M58 34v16" />
      </Svg>
    );
  }
  if (kategorie === 'Brautkleider') {
    return (
      <Svg width={groesse * 0.7} height={groesse} viewBox="0 0 64 92" fill="none" stroke={farbe} strokeWidth={1.4}>
        <Path d="M25 4c0 6-2 10-2 14 0 5 2 9 4 11L10 84c14 6 30 6 44 0L37 29c2-2 4-6 4-11 0-4-2-8-2-14" />
        <Path d="M27 29c3 2 7 2 10 0M23 18c3 2 15 2 18 0M22 60c6 3 14 3 20 0" />
      </Svg>
    );
  }
  return (
    <Svg width={groesse * 0.8} height={groesse} viewBox="0 0 64 80" fill="none" stroke={farbe} strokeWidth={1.4}>
      <Path d="M26 8c2-4 10-4 12 0" />
      <Path d="M24 10C16 30 10 52 8 76h48C54 52 48 30 40 10" />
      <Path d="M24 10c-2 20 0 44 4 66M40 10c2 20 0 44-4 66" />
    </Svg>
  );
}

export function HausIcon({ farbe, groesse = 22, gefuellt }: IconProps) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill={gefuellt ? farbe : 'none'} stroke={farbe} strokeWidth={2} strokeLinejoin="round">
      <Path d="M4 11l8-7 8 7v9a1 1 0 0 1-1 1h-4v-6h-6v6H5a1 1 0 0 1-1-1z" />
    </Svg>
  );
}

export function KachelnIcon({ farbe, groesse = 22 }: IconProps) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke={farbe} strokeWidth={2}>
      <Path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" strokeLinejoin="round" />
    </Svg>
  );
}

export function ChatIcon({ farbe, groesse = 22 }: IconProps) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke={farbe} strokeWidth={2} strokeLinejoin="round">
      <Path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1.1-4A8 8 0 1 1 20 12z" />
    </Svg>
  );
}

// Funkeln (für den Reiter Tipps)
export function FunkelnIcon({ farbe, groesse = 22 }: IconProps) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke={farbe} strokeWidth={2} strokeLinejoin="round">
      <Path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z" />
      <Path d="M19 15l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z" />
    </Svg>
  );
}

export function KameraIcon({ farbe, groesse = 28 }: IconProps) {
  return (
    <Svg width={groesse} height={groesse} viewBox="0 0 24 24" fill="none" stroke={farbe} strokeWidth={1.8} strokeLinejoin="round">
      <Path d="M4 8h3l1.5-2.5h7L17 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
      <Circle cx={12} cy={13} r={3.5} />
    </Svg>
  );
}
