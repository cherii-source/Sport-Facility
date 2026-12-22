import { useMemo, useState } from "react";
import { ChevronRight, DoorOpen, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const STATUS_LABEL = { maintenance: "Maintenance", closed: "Closed" };

export default function FacilityPicker({ facilities = [], freeMap, selectedId, onSelect, loading }) {
  const [sport, setSport] = useState("All");

  const sports = useMemo(
    () => ["All", ...Array.from(new Set(facilities.map((item) => item.sport_type).filter(Boolean)))],
    [facilities],
  );
  const list = useMemo(
    () => facilities.filter((item) => sport === "All" || item.sport_type === sport),
    [facilities, sport],
  );

  if (loading) {
    return (
      <div className="space-y-2.5">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="h-[74px] animate-pulse rounded-xl bg-secondary/70" />
        ))}
      </div>
    );
  }

  if (!facilities.length) {
    return (
      <p className="rounded-xl border border-dashed border-border bg-card/60 px-4 py-12 text-center text-sm text-muted-foreground">
        No facilities published yet. The sport center team adds them from the admin console.
      </p>
    );
  }

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-heading text-base font-bold tracking-[-0.01em]">Choose a facility</h2>
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {list.length} available
        </span>
      </div>

      {sports.length > 2 && (
        <div className="no-scrollbar -mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {sports.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setSport(item)}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition",
                sport === item
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground",
              )}
            >
              {item}
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 space-y-2.5">
        {list.map((facility) => {
          const selected = facility.id === selectedId;
          const blocked = facility.status !== "available";
          const free = freeMap?.get(facility.id);
          return (
            <button
              key={facility.id}
              type="button"
              disabled={blocked}
              onClick={() => onSelect?.(facility)}
              className={cn(
                "flex w-full items-center gap-3 rounded-xl border p-3 text-left transition",
                selected ? "border-primary bg-primary/[0.05]" : "border-border bg-card",
                !blocked && !selected && "hover:border-foreground/30",
                blocked && "opacity-60",
              )}
            >
              <span
                className={cn(
                  "grid h-11 w-11 shrink-0 place-items-center rounded-lg",
                  selected ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground/70",
                )}
              >
                {blocked ? <Wrench className="h-5 w-5" /> : <DoorOpen className="h-5 w-5" />}
              </span>

              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] font-bold leading-tight">{facility.name}</span>
                <span className="mt-0.5 block truncate text-[12px] text-muted-foreground">
                  {[facility.location, facility.capacity ? `${facility.capacity} people` : null, `${facility.slot_minutes || 60} min slots`]
                    .filter(Boolean)
                    .join(" · ")}
                </span>
              </span>

              {blocked ? (
                <span className="shrink-0 rounded-full bg-amber-100 px-2 py-1 text-[10px] font-bold uppercase tracking-[0.1em] text-amber-800">
                  {STATUS_LABEL[facility.status] || "Closed"}
                </span>
              ) : (
                <span className="tabular shrink-0 text-right">
                  <span className="block text-[13px] font-bold leading-none">{typeof free === "number" ? free : "—"}</span>
                  <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground">free today</span>
                </span>
              )}

              <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
            </button>
          );
        })}
      </div>
    </div>
  );
}