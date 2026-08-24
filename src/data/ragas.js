/**
 * Popular Carnatic Ragas with Aarohanam (Ascending) and Aavarohanam (Descending) Swara Sets
 * Frets are specified as numbers 0 to 12 (and their octave equivalents).
 */

export const RAGA_LIBRARY = [
  {
    id: 'mayamalavagowla',
    name: 'Mayamalavagowla',
    category: 'Melakarta 15',
    description: 'The fundamental learning raga of Carnatic music. Evokes peace, devotion, and structural stability.',
    swaras: [0, 1, 4, 5, 7, 8, 11, 12],
    aarohanam: 'S R1 G3 M1 P D1 N3 S\'',
    aavarohanam: 'S\' N3 D1 P M1 G3 R1 S'
  },
  {
    id: 'shankarabharanam',
    name: 'Dheerasankarabharanam',
    category: 'Melakarta 29',
    description: 'Majestic and uplifting raga, equivalent to Western Major Scale (C Major).',
    swaras: [0, 2, 4, 5, 7, 9, 11, 12],
    aarohanam: 'S R2 G3 M1 P D2 N3 S\'',
    aavarohanam: 'S\' N3 D2 P M1 G3 R2 S'
  },
  {
    id: 'kalyani',
    name: 'Mechakalyani',
    category: 'Melakarta 65',
    description: 'Grand, auspicious, and emotive. Features Prati Madhyamam (M2).',
    swaras: [0, 2, 4, 6, 7, 9, 11, 12],
    aarohanam: 'S R2 G3 M2 P D2 N3 S\'',
    aavarohanam: 'S\' N3 D2 P M2 G3 R2 S'
  },
  {
    id: 'mohanam',
    name: 'Mohanam',
    category: 'Janya of Harikambhoji',
    description: 'Pentatonic raga of immense sweetness and widespread popularity across global traditions.',
    swaras: [0, 2, 4, 7, 9, 12],
    aarohanam: 'S R2 G3 P D2 S\'',
    aavarohanam: 'S\' D2 P G3 R2 S'
  },
  {
    id: 'hamsadhvani',
    name: 'Hamsadhvani',
    category: 'Janya of Shankarabharanam',
    description: 'Bright and energetic pentatonic raga associated with Lord Ganesha.',
    swaras: [0, 2, 4, 7, 11, 12],
    aarohanam: 'S R2 G3 P N3 S\'',
    aavarohanam: 'S\' N3 P G3 R2 S'
  },
  {
    id: 'hindolam',
    name: 'Hindolam',
    category: 'Janya of Natabhairavi',
    description: 'Soothing and meditative pentatonic scale (S G2 M1 D1 N2 S\').',
    swaras: [0, 3, 5, 8, 10, 12],
    aarohanam: 'S G2 M1 D1 N2 S\'',
    aavarohanam: 'S\' N2 D1 M1 G2 S'
  },
  {
    id: 'todi',
    name: 'Hanumatodi',
    category: 'Melakarta 8',
    description: 'Profoundly serious and Gamaka-rich classical raga.',
    swaras: [0, 1, 3, 5, 7, 8, 10, 12],
    aarohanam: 'S R1 G2 M1 P D1 N2 S\'',
    aavarohanam: 'S\' N2 D1 P M1 G2 R1 S'
  },
  {
    id: 'kharaharapriya',
    name: 'Kharaharapriya',
    category: 'Melakarta 22',
    description: 'Profound, versatile scale equivalent to Dorian mode in Western music.',
    swaras: [0, 2, 3, 5, 7, 9, 10, 12],
    aarohanam: 'S R2 G2 M1 P D2 N2 S\'',
    aavarohanam: 'S\' N2 D2 P M1 G2 R2 S'
  },
  {
    id: 'revati',
    name: 'Revati',
    category: 'Janya of Hanumatodi',
    description: 'Mystical and intense pentatonic raga evoking deep devotion.',
    swaras: [0, 1, 5, 7, 10, 12],
    aarohanam: 'S R1 M1 P N2 S\'',
    aavarohanam: 'S\' N2 P M1 R1 S'
  }
];

/**
 * Check if a fret number belongs to a raga's active swara set
 */
export function isFretInRaga(fretNum, ragaSwaras) {
  if (!ragaSwaras || ragaSwaras.length === 0) return true;
  const modFret = fretNum % 12;
  return ragaSwaras.includes(modFret);
}
