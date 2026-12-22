import { Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatTime, longDate } from "@/lib/slots";

const MEMBER_LABEL = { student: "Student", lecturer: "Lecturer", staff: "Staff" };

function Field({ label, value, hint }) {
  return (
    <div className="rounded-xl border border-border bg-card px-3.5 py-2.5">
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-muted-foreground">{label}</p>
      <p className="mt-1 truncate text-[13.5px] font-semibold">{value || "—"}</p>
      {hint && <p className="mt-0.5 text-[11px] text-muted-foreground">{hint}</p>}
    </div>
  );
}

export default function BorrowerForm({
  user,
  facility,
  date,
  slot,
  duration,
  purpose,
  onPurposeChange,
  onSubmit,
  pending,
  error,
  onBack,
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-heading text-base font-bold tracking-[-0.01em]">Borrower details</h2>
        <Link to="/account" className="text-[11.5px] font-semibold text-primary hover:underline">
          Edit profile
        </Link>
      </div>
      <p className="mt-0.5 text-[12.5px] text-muted-foreground">
        Taken from your BINUS account and printed on the booking ID.
      </p>

      <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
        <Field label="Full name" value={user?.full_name} />
        <Field
          label="Binusian ID / NIM"
          value={user?.binusian_id}
          hint={user?.binusian_id ? null : "Add it to your profile"}
        />
        <Field label="Member type" value={MEMBER_LABEL[user?.member_type] || "Student"} />
        <Field label="Email" value={user?.email} />
      </div>

      <div className="mt-4 space-y-2">
        <Label htmlFor="purpose" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Purpose <span className="font-medium normal-case tracking-normal">(optional)</span>
        </Label>
        <Input
          id="purpose"
          value={purpose}
          onChange={(event) => onPurposeChange(event.target.value)}
          placeholder="Practice, class match, department game…"
          maxLength={240}
          className="h-11"
        />
      </div>

      <div className="mt-4 rounded-xl bg-secondary px-4 py-3">
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Session</span>
          <span className="tabular text-[13px] font-bold">
            {slot ? `${formatTime(slot.start_min)} – ${formatTime(slot.start_min + duration)}` : "—"}
          </span>
        </div>
        <p className="mt-1 text-[12px] text-muted-foreground">
          {facility?.name} · {longDate(date)}
        </p>
      </div>

      {error && <p className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-[13px] font-medium text-destructive">{error}</p>}

      <div className="mt-4 flex items-center gap-2">
        <Button variant="outline" className="h-11" onClick={onBack} disabled={pending}>
          <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
        </Button>
        <Button className="h-11 flex-1" disabled={pending || !slot} onClick={onSubmit}>
          {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {pending ? "Reserving…" : "Confirm booking"}
        </Button>
      </div>
      <p className="mt-3 text-[11px] text-muted-foreground">
        Cancel or reschedule any time before the session starts.
      </p>
    </div>
  );
}