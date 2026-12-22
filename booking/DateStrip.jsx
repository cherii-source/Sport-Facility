import { addDays, dateParts, todayKey } from "@/lib/slots";
import { cn } from "@/lib/utils";

export default function DateStrip({ value, onChange, days = 14 }) {
  const start = todayKey();
  const options = Array.from({ length: days }, (_, index) => {
    const key = addDays(start, index);
    const parts = dateParts(key);
    return { key, ...parts, isToday: index === 0 };
  });

  return (
    <div className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
      {options.map((option) => {
        const selected = option.key === value;
        return (
          <button
            key={option.key}
            type="button"
            onClick={() => onChange(option.key)}
            className={cn(
              "flex w-[62px] shrink-0 flex-col items-center gap-0.5 rounded-xl border px-2 py-2.5 transition",
              selected
                ? "border-foreground bg-foreground text-background"
                : "border-border bg-card text-foreground hover:border-foreground/30",
            )}
          >
            <span className={cn("text-[10px] font-bold uppercase tracking-[0.1em]", selected ? "text-background/70" : "text-muted-foreground")}>
              {option.isToday ? "Today" : option.weekday}
            </span>
            <span className="tabular text-[17px] font-bold leading-none">{option.day}</span>
            <span className={cn("text-[10px] font-medium", selected ? "text-background/70" : "text-muted-foreground")}>
              {option.monthShort}
            </span>
          </button>
        );
      })}
    </div>
  );
}