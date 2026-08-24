/**
 * Carnatic Swara Data & Frequency Mapping
 * 12 Chromatic Frets per Octave (Total 24 Frets across 2 Octaves)
 */

export const SWARA_LIST = [
  { fret: 0,  code: 'Sa',   name: 'Shadjam',                 short: 'S',  devanagari: 'स',  western: 'Tonic' },
  { fret: 1,  code: 'Ri1',  name: 'Suddha Rishabham',        short: 'R1', devanagari: 'ऋ१', western: 'm2' },
  { fret: 2,  code: 'Ri2',  name: 'Chathusruthi Rishabham',   short: 'R2', devanagari: 'ऋ२', western: 'M2', alt: 'Ga1' },
  { fret: 3,  code: 'Ga2',  name: 'Sadharana Gandharam',     short: 'G2', devanagari: 'ग२', western: 'm3', alt: 'Ri3' },
  { fret: 4,  code: 'Ga3',  name: 'Antara Gandharam',        short: 'G3', devanagari: 'ग३', western: 'M3' },
  { fret: 5,  code: 'Ma1',  name: 'Suddha Madhyamam',        short: 'M1', devanagari: 'म१', western: 'P4' },
  { fret: 6,  code: 'Ma2',  name: 'Prati Madhyamam',         short: 'M2', devanagari: 'म२', western: 'TT' },
  { fret: 7,  code: 'Pa',   name: 'Panchamam',               short: 'P',  devanagari: 'प',  western: 'P5' },
  { fret: 8,  code: 'Dha1', name: 'Suddha Dhaivatham',       short: 'D1', devanagari: 'ध१', western: 'm6' },
  { fret: 9,  code: 'Dha2', name: 'Chathusruthi Dhaivatham',  short: 'D2', devanagari: 'ध२', western: 'M6', alt: 'Ni1' },
  { fret: 10, code: 'Ni2',  name: 'Kaisiki Nishadam',        short: 'N2', devanagari: 'नि२', western: 'm7', alt: 'Dha3' },
  { fret: 11, code: 'Ni3',  name: 'Kakali Nishadam',         short: 'N3', devanagari: 'नि३', western: 'M7' },
];

/**
 * Get Swara info for any fret number 0..24
 */
export function getSwaraForFret(fretNum) {
  const octaveIndex = Math.floor(fretNum / 12);
  const baseFret = fretNum % 12;
  const baseSwara = SWARA_LIST[baseFret];

  let octaveMark = '';
  if (octaveIndex === 1) octaveMark = '˙'; // High octave dot
  if (octaveIndex === 2) octaveMark = '¨'; // Double high dot

  return {
    ...baseSwara,
    fretNumber: fretNum,
    octaveIndex,
    displayCode: `${baseSwara.code}${octaveMark}`,
    displayShort: `${baseSwara.short}${octaveMark}`,
    devanagariDisplay: `${baseSwara.devanagari}${octaveMark}`
  };
}

/**
 * Available Base Tonics (Shruti)
 */
export const TONIC_OPTIONS = [
  { name: 'C',  freq: 130.81, label: 'C (1 Kattai / Low)' },
  { name: 'C#', freq: 138.59, label: 'C# (1.5 Kattai / Standard)' },
  { name: 'D',  freq: 146.83, label: 'D (2 Kattai)' },
  { name: 'D#', freq: 155.56, label: 'D# (2.5 Kattai)' },
  { name: 'E',  freq: 164.81, label: 'E (3 Kattai)' },
  { name: 'F',  freq: 174.61, label: 'F (4 Kattai)' },
  { name: 'F#', freq: 185.00, label: 'F# (4.5 Kattai)' },
  { name: 'G',  freq: 196.00, label: 'G (5 Kattai)' },
  { name: 'G#', freq: 207.65, label: 'G# (5.5 Kattai)' },
  { name: 'A',  freq: 220.00, label: 'A (6 Kattai)' },
  { name: 'A#', freq: 233.08, label: 'A# (6.5 Kattai)' },
  { name: 'B',  freq: 246.94, label: 'B (7 Kattai)' }
];
