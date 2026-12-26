// Das KI-Modell (40 MB) in fünf Stücken, damit das Handy beim Laden nie alles auf einmal im Speicher halten muss
export const MODELL_TEILE: number[] = [
  require('../../assets/fotosuche/modell-1.bin'),
  require('../../assets/fotosuche/modell-2.bin'),
  require('../../assets/fotosuche/modell-3.bin'),
  require('../../assets/fotosuche/modell-4.bin'),
  require('../../assets/fotosuche/modell-5.bin'),
];
