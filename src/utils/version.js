// Minimal semver-style comparator for "X.Y.Z" version strings — avoids pulling in a whole semver package
// for the one comparison this app needs (checking against the backend's minAppVersion setting).
function parse(v) {
  return String(v || '0.0.0').split('.').map((n) => parseInt(n, 10) || 0);
}
// true when `current` is the same as or newer than `minimum`.
export function isVersionAtLeast(current, minimum) {
  const a = parse(current); const b = parse(minimum);
  for (let i = 0; i < Math.max(a.length, b.length); i += 1) {
    const diff = (a[i] || 0) - (b[i] || 0);
    if (diff !== 0) return diff > 0;
  }
  return true;
}
