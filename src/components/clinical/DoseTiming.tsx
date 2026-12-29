import { DOSE_TIMES, timingNotation, type DoseTime } from "@/utils/dose-timing";
import { Sunrise, Sun, Sunset, MoonStar } from "lucide-react";

const ICONS = { Morning: Sunrise, Afternoon: Sun, Evening: Sunset, Night: MoonStar } as const;

/** Pen-and-paper style timing picker: tick Morning/Afternoon/Evening/Night. */
export const DoseTimingPicker = ({
  value,
  onChange,
}: {
  value: DoseTime[];
  onChange: (times: DoseTime[]) => void;
}) => (
  <div>
    <span className="font-semibold text-xs">Time to take — like a handwritten prescription *</span>
    <div className="mt-1 grid grid-cols-4 gap-1.5" role="group" aria-label="Dose timing">
      {DOSE_TIMES.map((t) => {
        const Icon = ICONS[t];
        const active = value.includes(t);
        return (
          <button
            key={t}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? value.filter((x) => x !== t) : [...value, t])}
            className={`flex flex-col items-center gap-0.5 rounded-xl border px-1 py-2 text-[11px] font-bold transition-colors ${
              active
                ? "border-[#003087] bg-[#003087] text-white dark:border-[#FFC439] dark:bg-[#FFC439] dark:text-black"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
          >
            <Icon className="h-4 w-4" />
            {t}
            <span aria-hidden>{active ? "✓ 1" : "— 0"}</span>
          </button>
        );
      })}
    </div>
    <p className="mt-1 text-[11px] text-muted-foreground">
      {value.length
        ? `${timingNotation(value)} — ${DOSE_TIMES.filter((t) => value.includes(t)).join(", ")}`
        : "Tick at least one time of day."}
    </p>
  </div>
);

/** Read-only timing chips for patient/dispensary views. */
export const DoseTimingChips = ({ times }: { times: DoseTime[] }) => {
  if (!times.length) return null;
  return (
    <div className="flex flex-wrap items-center gap-1.5" aria-label={`Take in the ${times.join(", ")}`}>
      {DOSE_TIMES.map((t) => {
        const Icon = ICONS[t];
        const active = times.includes(t);
        return (
          <span
            key={t}
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-bold ${
              active
                ? "border-[#003087] bg-[#003087] text-white dark:border-[#FFC439] dark:bg-[#FFC439] dark:text-black"
                : "border-border text-muted-foreground opacity-50 line-through"
            }`}
          >
            <Icon className="h-3 w-3" /> {t} {active ? "✓" : "—"}
          </span>
        );
      })}
      <span className="text-[11px] font-semibold text-muted-foreground">({timingNotation(times)})</span>
    </div>
  );
};
