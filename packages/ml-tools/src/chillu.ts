// Older Malayalam text encodes chillu letters as consonant + virama + ZWJ.
// Unicode 5.1 added atomic chillu code points. Both render the same, but they
// don't match each other in search or comparisons, so normalize to atomic.
// Escapes are used because the ZWJ is invisible and easily lost in editors.
const VIRAMA_ZWJ = '\u0D4D\u200D';
const CHILLU_SEQUENCES: Array<[string, string]> = [
  ['\u0D23' + VIRAMA_ZWJ, '\u0D7A'], // ണ → ൺ
  ['\u0D28' + VIRAMA_ZWJ, '\u0D7B'], // ന → ൻ
  ['\u0D30' + VIRAMA_ZWJ, '\u0D7C'], // ര → ർ
  ['\u0D32' + VIRAMA_ZWJ, '\u0D7D'], // ല → ൽ
  ['\u0D33' + VIRAMA_ZWJ, '\u0D7E'], // ള → ൾ
  ['\u0D15' + VIRAMA_ZWJ, '\u0D7F'], // ക → ൿ
];

export function normalizeMalayalam(text: string): string {
  let out = text.normalize('NFC');
  for (const [legacy, atomic] of CHILLU_SEQUENCES) {
    out = out.replaceAll(legacy, atomic);
  }
  return out;
}
