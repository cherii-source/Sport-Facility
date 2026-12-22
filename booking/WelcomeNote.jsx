import { useEffect, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

const KEY = "binus.sport.welcome.v1";

const STEPS = [
  ["Choose a facility", "Pick the venue you want to play in."],
  ["Choose your date & time", "Live availability, updated as people book."],
  ["Confirm your details", "Your Binusian ID is printed on the booking."],
];

export default function WelcomeNote() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.localStorage.getItem(KEY)) setOpen(true);
  }, []);

  const close = (next) => {
    if (!next && typeof window !== "undefined") window.localStorage.setItem(KEY, "1");
    setOpen(next);
  };

  return (
    <Dialog open={open} onOpenChange={close}>
      <DialogContent className="max-w-md gap-0 rounded-[1.25rem] p-6">
        <DialogHeader className="space-y-1 text-left">
          <DialogTitle className="font-heading text-xl font-extrabold tracking-[-0.02em]">
            Welcome to BINUS Sport Center
          </DialogTitle>
          <DialogDescription className="text-[13px] text-muted-foreground">
            Three steps to book your facility.
          </DialogDescription>
        </DialogHeader>

        <ol className="mt-4 space-y-2.5">
          {STEPS.map(([title, body], index) => (
            <li key={title} className="flex gap-3 rounded-xl border border-border bg-card px-3.5 py-2.5">
              <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
                {index + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-[13px] font-bold leading-tight">{title}</span>
                <span className="mt-0.5 block text-[12px] text-muted-foreground">{body}</span>
              </span>
            </li>
          ))}
        </ol>

        <p className="mt-4 rounded-xl bg-secondary px-3.5 py-2.5 text-[11.5px] leading-relaxed text-muted-foreground">
          Every Binusian can book a facility for max. 3 hours per session, up to 2 bookings a day. Slots close 15 minutes
          before they start.
        </p>

        <Button className="mt-4 h-11 w-full" onClick={() => close(false)}>
          Start booking
        </Button>
      </DialogContent>
    </Dialog>
  );
}