import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const STEPS = ["Facility", "Date & time", "Your details"];

export default function StepBar({ step, maxStep = 1, onJump }) {
  return (
    <ol className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
      {STEPS.map((label, index) => {
        const number = index + 1;
        const done = step > number;
        const active = step === number;
        const reachable = number <= maxStep && !done && Boolean(onJump);
        return (
          <li key={label} className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={!reachable}
              onClick={() => reachable && onJump(number)}
              className={cn(
                "flex items-center gap-2 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold transition",
                active && "border-foreground bg-foreground text-background",
                done && "border-primary/25 bg-primary/[0.06] text-primary",
                !active && !done && "border-border bg-card text-muted-foreground",
                reachable && !active && "hover:border-foreground/30",
              )}
            >
              <span
                className={cn(
                  "grid h-5 w-5 place-items-center rounded-full text-[10px] font-bold",
                  active && "bg-background/20 text-background",
                  done && "bg-primary text-primary-foreground",
                  !active && !done && "bg-secondary text-muted-foreground",
                )}
              >
                {done ? <Check className="h-3 w-3" /> : number}
              </span>
              {label}
            </button>
            {number < STEPS.length && <span className="h-px w-4 bg-border sm:w-6" />}
          </li>
        );
      })}
    </ol>
  );
}