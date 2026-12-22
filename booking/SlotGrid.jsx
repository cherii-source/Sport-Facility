import { Check, Lock, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

const TONE = {
  available: "border-border bg-card hover:border-primary hover:bg-primary/[0.04]",
  booked: "border-transparent bg-secondary text-muted-foreground",
  past: "border-transparent bg-secondary/50 text-muted-foreground/60",
  closed: "border-transparent bg-secondary/50 text-muted-foreground/60",
};

const LABEL = {
  available: "Available",
  booked: "Booked",
  past: "Passed",
  closed: "Closed",
};

export default function SlotGrid({ slots = [], onSelect, loading = false, columns = 3 }) {
  if (loading) {
    return (
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {Array.from({ length: 9 }).map((_, index) => (
          <div key={index} className="h-[58px] animate-pulse rounded-xl bg-secondary/70" />
        ))}
      </div>
    );
  }

  if (!slots.length) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-card/60 px-4 py-8 text-center text-sm text-muted-foreground">
        No slots on this day.
      </p>
    );
  }

  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
      {slots.map((slot) => {
        const selectable = slot.status === "available";
        return (
          <button
            key={slot.start_min}
            type="button"
            disabled={!selectable}
            onClick={() => selectable && onSelect?.(slot)}
            className={cn(
              "group flex flex-col items-start gap-1 rounded-xl border px-3 py-2.5 text-left transition",
              TONE[slot.status],
              selectable && "cursor-pointer",
            )}
          >
            <span className="tabular flex items-center gap-1 text-[13px] font-semibold leading-none">
              {slot.start_time}
              <span className="text-[10px] font-medium text-muted-foreground">– {slot.end_time}</span>
            </span>
            <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.1em]">
              {selectable ? (
                <>
                  <Check className="h-3 w-3 text-emerald-600" /> {LABEL.available}
                </>
              ) : slot.status === "booked" ? (
                <>
                  <Lock className="h-3 w-3" /> {slot.mine ? "Yours" : LABEL.booked}
                </>
              ) : (
                <>
                  <Minus className="h-3 w-3" /> {LABEL[slot.status]}
                </>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}