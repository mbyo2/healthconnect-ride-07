// Handwritten-prescription dose timing (CEO 2026-12-29): like a pen-written
// script, every medicine says WHEN in the day it is taken —
// Morning / Afternoon / Evening / Night — with the familiar 1-0-1-0 notation.
// Live comprehensive_prescriptions has no timing/frequency column, so the
// timing is encoded as a readable prefix of `instructions`, which every
// surface (patient, dispensary, print) already displays.
export const DOSE_TIMES = ["Morning", "Afternoon", "Evening", "Night"] as const;
export type DoseTime = (typeof DOSE_TIMES)[number];

export const timingNotation = (times: readonly DoseTime[]): string =>
  DOSE_TIMES.map((t) => (times.includes(t) ? "1" : "0")).join("-");

export const formatDoseTiming = (times: readonly DoseTime[]): string =>
  times.length === 0
    ? ""
    : `Timing: ${DOSE_TIMES.map((t) => `${t} ${times.includes(t) ? "✓" : "—"}`).join(" · ")} (${timingNotation(times)}).`;

export const withDoseTiming = (times: readonly DoseTime[], instructions: string): string =>
  [formatDoseTiming(times), instructions.trim()].filter(Boolean).join(" ");

const TIMING_PREFIX =
  /^Timing:\s*Morning\s*([✓—])\s*·\s*Afternoon\s*([✓—])\s*·\s*Evening\s*([✓—])\s*·\s*Night\s*([✓—])\s*\([01]-[01]-[01]-[01]\)\.\s*/;

export const parseDoseTiming = (
  instructions?: string | null,
): { times: DoseTime[]; rest: string } => {
  const text = instructions ?? "";
  const m = text.match(TIMING_PREFIX);
  if (!m) return { times: [], rest: text };
  return {
    times: DOSE_TIMES.filter((_, i) => m[i + 1] === "✓"),
    rest: text.slice(m[0].length),
  };
};
