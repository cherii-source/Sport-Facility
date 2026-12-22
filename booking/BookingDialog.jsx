import { useEffect, useMemo, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createBooking } from "@/lib/server-fns";
import { formatTime, longDate } from "@/lib/slots";
import { cn } from "@/lib/utils";

export default function BookingDialog({ open, onOpenChange, facility, date, slots, slot, onBooked }) {
  const queryClient = useQueryClient();
  const createBookingFn = useServerFn(createBooking);
  const [duration, setDuration] = useState(60);
  const [purpose, setPurpose] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const step = Number(facility?.slot_minutes) || 60;

  useEffect(() => {
    if (open) {
      setDuration(step);
      setPurpose("");
      setResult(null);
      setError("");
    }
  }, [open, slot?.start_min, step]);

  const options = useMemo(() => {
    if (!slot) return [];
    const list = [];
    for (let length = step; length <= step * 3; length += step) {
      const end = slot.start_min + length;
      const covering = slots.filter((s) => s.start_min >= slot.start_min && s.end_min <= end);
      const free = covering.length === length / step && covering.every((s) => s.status === "available");
      if (!free) break;
      list.push(length);
    }
    return list;
  }, [slot, slots, step]);

  const mutation = useMutation({
    mutationFn: () =>
      createBookingFn({
        data: {
          facilityId: facility.id,
          date,
          startMin: slot.start_min,
          durationMin: duration,
          purpose: purpose.trim(),
        },
      }),
    onSuccess: (data) => {
      setResult(data);
      queryClient.invalidateQueries({ queryKey: ["availability"] });
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["overview"] });
      onBooked?.(data);
    },
    onError: (err) => setError(err?.message || "We couldn't save that booking. Please try again."),
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 overflow-hidden rounded-[1.25rem] p-0">
        {result ? (
          <div className="p-6">
            <div className="flex items-center gap-2 text-emerald-700">
              <CheckCircle2 className="h-5 w-5" />
              <p className="text-[11px] font-bold uppercase tracking-[0.16em]">Booking confirmed</p>
            </div>
            <DialogHeader className="mt-3 space-y-1 text-left">
              <DialogTitle className="font-heading text-2xl font-extrabold tracking-[-0.02em]">
                {result.facility_name}
              </DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {longDate(result.date)} · {result.start_time} – {result.end_time}
              </DialogDescription>
            </DialogHeader>
            <div className="mt-5 rounded-xl border border-dashed border-primary/30 bg-primary/[0.04] px-4 py-3">
              <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-primary">Booking ID</p>
              <p className="tabular mt-1 font-mono text-lg font-bold tracking-tight">{result.booking_code}</p>
              <p className="mt-1 text-[11px] text-muted-foreground">Show this ID at the venue counter.</p>
            </div>
            <Button className="mt-5 h-11 w-full" onClick={() => onOpenChange(false)}>
              Done
            </Button>
          </div>
        ) : (
          <div className="p-6">
            <DialogHeader className="space-y-1 text-left">
              <DialogTitle className="font-heading text-xl font-extrabold tracking-[-0.02em]">Confirm your booking</DialogTitle>
              <DialogDescription className="text-sm text-muted-foreground">
                {facility?.name} · {date ? longDate(date) : ""}
              </DialogDescription>
            </DialogHeader>

            <div className="mt-5 space-y-4">
              <div className="flex items-center justify-between rounded-xl bg-secondary px-4 py-3">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Time</span>
                <span className="tabular text-sm font-bold">
                  {slot ? `${formatTime(slot.start_min)} – ${formatTime(slot.start_min + duration)}` : ""}
                </span>
              </div>

              <div className="space-y-2">
                <Label className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Duration</Label>
                <div className="flex gap-2">
                  {options.map((length) => (
                    <button
                      key={length}
                      type="button"
                      onClick={() => setDuration(length)}
                      className={cn(
                        "flex-1 rounded-xl border px-3 py-2.5 text-[13px] font-semibold transition",
                        duration === length
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-card hover:border-foreground/30",
                      )}
                    >
                      {length / 60} hour{length / 60 > 1 ? "s" : ""}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="booking-purpose" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                  What is it for? <span className="font-medium normal-case tracking-normal text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="booking-purpose"
                  value={purpose}
                  onChange={(event) => setPurpose(event.target.value)}
                  placeholder="Practice, class match, department game…"
                  maxLength={240}
                  className="h-11"
                />
              </div>

              {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-[13px] font-medium text-destructive">{error}</p>}

              <Button className="h-11 w-full" disabled={mutation.isPending} onClick={() => mutation.mutate()}>
                {mutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {mutation.isPending ? "Reserving…" : "Confirm booking"}
              </Button>
              <p className="text-center text-[11px] text-muted-foreground">
                Cancel or reschedule any time before the session starts.
              </p>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}