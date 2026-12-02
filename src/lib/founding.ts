/**
 * Founding 10 — pure helpers (CEO 2026-12-02).
 *
 * The Founding 10 programme reserves 10 places for the first Zambian
 * facilities to SIGN with Doc'O Clock. The public counter counts signed
 * facilities only — a superadmin records a signing via
 * mark_founding_facility() after the commercial agreement is signed.
 * Applications and expressions of interest NEVER move the counter.
 *
 * The public wall lists a facility only when it has both signed AND
 * consented in writing to be named (public_consent on the founding row).
 * These helpers mirror that rule for display code and unit tests; the
 * database (get_founding_wall) is the source of truth.
 */

export const FOUNDING_CAP = 10;

/** The only application-source tag the claim flow may store. */
export const FOUNDING_SOURCE = "founding10" as const;

export interface FoundingWallEntry {
  sequence: number;
  display_name: string;
  /** Pre-formatted by the server, e.g. "December 2026". */
  signed_month: string;
}

export interface FoundingWallData {
  cap: number;
  /** Signed facilities, whether or not they consented to be named. */
  claimed: number;
  /** Signed AND consented facilities, in wall order. */
  wall: FoundingWallEntry[];
}

/**
 * Read the application source from a URL search string/params. Allowlist:
 * only the exact value 'founding10' is honoured; anything else (missing,
 * unknown, tampered) yields null so the application is stored untagged.
 */
export function readApplicationSource(
  params: URLSearchParams | string | null | undefined
): typeof FOUNDING_SOURCE | null {
  if (!params) return null;
  const sp = typeof params === "string" ? new URLSearchParams(params) : params;
  return sp.get("source") === FOUNDING_SOURCE ? FOUNDING_SOURCE : null;
}

/** "0 of 10 founding places claimed" — always derived from the real count. */
export function foundingCounterText(
  claimed: number,
  cap: number = FOUNDING_CAP
): string {
  const safe = Number.isFinite(claimed) ? Math.max(0, Math.floor(claimed)) : 0;
  return `${safe} of ${cap} founding places claimed`;
}

export function foundingPlacesLeft(
  claimed: number,
  cap: number = FOUNDING_CAP
): number {
  const safe = Number.isFinite(claimed) ? Math.max(0, Math.floor(claimed)) : 0;
  return Math.max(0, cap - safe);
}

/**
 * Lowest free wall sequence in 1..cap given the taken sequences, or null
 * when the wall is full. Mirrors the sequence picker in
 * mark_founding_facility() so the cap rule is testable in pure TS.
 */
export function nextFreeSequence(
  taken: number[],
  cap: number = FOUNDING_CAP
): number | null {
  const used = new Set(taken);
  for (let s = 1; s <= cap; s += 1) {
    if (!used.has(s)) return s;
  }
  return null;
}

/** Wall entries in display order (sequence ascending), defensively copied. */
export function sortFoundingWall(
  wall: FoundingWallEntry[] | null | undefined
): FoundingWallEntry[] {
  return [...(wall ?? [])].sort((a, b) => a.sequence - b.sequence);
}
