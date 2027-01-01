/** Compares versions like "6.1.10.0" number by number. Positive if a is newer, negative if b is newer. */
export default function compareVersion(a: string, b: string) {
  const aParts = a.split('.').map(Number);
  const bParts = b.split('.').map(Number);

  for (let i = 0; i < Math.max(aParts.length, bParts.length); i++) {
    const difference = (aParts[i] || 0) - (bParts[i] || 0);
    if (difference) return difference;
  }

  return 0;
}
