/** Number of `--avatar-*` tint tokens. */
export const AVATAR_TINT_COUNT = 8;

/** Stable tint index for a symbol: FNV-1a of the uppercase symbol, as in the design. */
export function avatarTintIndex(symbol: string): number {
  let h = 0x811c9dc5;
  const s = symbol.toUpperCase();
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h % AVATAR_TINT_COUNT;
}
