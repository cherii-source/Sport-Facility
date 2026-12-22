import { useMemo } from "react";
import { ArrowLeft, Loader2 } from "lucide-react";
import DateStrip from "@/components/booking/DateStrip";
import SlotGrid from "@/components/booking/SlotGrid";
import { Button } from "@/components/ui/button";
import { formatTime, longDate } from "@/lib/slots";
import { cn } from "@/lib/utils";

export default function SchedulePicker({
  facility,
  date,
  onDateChange,
  slots = [],
  loading,
  isFetching,
  slot,
  duration,
  onSlotChange,
  onDurationChange,
  onBack,
  onContinue,
}) {
  const step = Number(facility?.slot_minutes) || 60;
  const free = slots.filter((item) => item.status === "available").length;

  const options = useMemo(() => {
    if (!slot) return [];
    const list = [];
    for (let length = step; length <= step * 3; length += step) {
      const end = slot.start_min + length;
      const covering = slots.filter((item) => item.start_min >= slot.start_min && item.end_min <= end);
      const freeSlots = covering.length === length / step && covering.every((item) => item.status === "available");
      if (!freeSlots) break;
      list.push(length);
    }
    return list;
  }, [slot, slots, step]);

  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-heading text-base font-bold tracking-[-0.01em]">Choose date &amp; time</h2>
        <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
          {isFetching ? "Updating…" : `${free} free`}
        </span>
      </div>

      <p className="mt-0.5 text-[12.5px] text-muted-foreground">{facility?.name}</p>

      <div className="mt-4">
        <DateStrip value={date} onChange={onDateChange} />
      </div>

      <p className="mt-4 text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{longDate(date)}</p>

      <div className="mt-2.5 max-h-[44vh] overflow-y-auto pr-0.5">
        <SlotGrid slots={slots} loading={loading} columns={3} onSelect={onSlotChange} />
      </div>

      {slot && (
        <div className="mt-4 rounded-xl border border-border bg-secondary/50 p-3.5">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Duration</p>
          <div className="mt-2 flex gap-2">
            {options.map((length) => (
              <button
                key={length}
                type="button"
                onClick={() => onDurationChange(length)}
                className={cn(
                  "flex-1 rounded-lg border px-3 py-2 text-[12.5px] font-semibold transition",
                  duration === length
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card hover:border-foreground/30",
                )}
              >
                {length / 60} hour{length / 60 > 1 ? "s" : ""}
              </button>
            ))}
          </div>
          <p className="tabular mt-2 text-[12px] font-semibold">
            {formatTime(slot.start_min)} – {formatTime(slot.start_min + duration)}
          </p>
        </div>
      )}

      <div className="mt-4 flex items-center gap-2">
        <Button variant="outline" className="h-11" onClick={onBack}>
          <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
        </Button>
        <Button className="h-11 flex-1" disabled={!slot} onClick={onContinue}>
          {slot ? "Continue" : "Pick a slot to continue"}
        </Button>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[11px] text-muted-foreground">
        {isFetching && <Loader2 className="h-3 w-3 animate-spin" />}
        Max. 3 hours per session · slots close 15 minutes before they start.
      </p>
    </div>
  );
}