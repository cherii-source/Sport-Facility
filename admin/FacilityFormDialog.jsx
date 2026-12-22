import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const SPORTS = ["Futsal", "Basketball", "Badminton", "Volleyball", "Tennis", "Table Tennis", "Squash", "Gym", "Swimming"];
const SLOTS = [30, 60, 90, 120];
const STATUSES = [
  { value: "available", label: "Open for booking" },
  { value: "maintenance", label: "Under maintenance" },
  { value: "closed", label: "Closed" },
];

const EMPTY = {
  name: "",
  sport_type: "Futsal",
  location: "",
  capacity: 12,
  open_time: "07:00",
  close_time: "21:00",
  slot_minutes: 60,
  status: "available",
  image_url: "",
  description: "",
  notes: "",
};

export default function FacilityFormDialog({ open, onOpenChange, facility, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setError("");
    setForm(facility ? { ...EMPTY, ...facility } : EMPTY);
  }, [open, facility]);

  const set = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  async function save(event) {
    event.preventDefault();
    setError("");
    if (!form.name.trim()) {
      setError("Give the facility a name.");
      return;
    }
    setSaving(true);
    const payload = {
      name: form.name.trim(),
      sport_type: form.sport_type,
      location: form.location.trim(),
      capacity: Number(form.capacity) || 0,
      open_time: form.open_time,
      close_time: form.close_time,
      slot_minutes: Number(form.slot_minutes) || 60,
      status: form.status,
      image_url: form.image_url.trim(),
      description: form.description.trim(),
      notes: form.notes.trim(),
    };
    try {
      if (facility?.id) await base44.entities.Facility.update(facility.id, payload);
      else await base44.entities.Facility.create(payload);
      onSaved?.();
      onOpenChange(false);
    } catch (err) {
      setError(err?.message || "We couldn't save the facility. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-lg overflow-y-auto rounded-[1.25rem]">
        <DialogHeader className="space-y-1 text-left">
          <DialogTitle className="font-heading text-xl font-extrabold tracking-[-0.02em]">
            {facility ? "Edit facility" : "New facility"}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            Opening hours, slot length and status decide which slots students can book.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={save} className="space-y-4 pt-2">
          <div className="space-y-2">
            <Label htmlFor="facility-name" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Name
            </Label>
            <Input id="facility-name" value={form.name} onChange={set("name")} placeholder="Futsal Arena" className="h-11" maxLength={80} />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Sport</Label>
              <Select value={form.sport_type} onValueChange={(value) => setForm((prev) => ({ ...prev, sport_type: value }))}>
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SPORTS.map((sport) => (
                    <SelectItem key={sport} value={sport}>
                      {sport}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="facility-location" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Location
              </Label>
              <Input id="facility-location" value={form.location} onChange={set("location")} placeholder="Sport Center, 1st floor" className="h-11" maxLength={80} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="facility-open" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Opens
              </Label>
              <Input id="facility-open" type="time" value={form.open_time} onChange={set("open_time")} className="tabular h-11 px-2" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="facility-close" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Closes
              </Label>
              <Input id="facility-close" type="time" value={form.close_time} onChange={set("close_time")} className="tabular h-11 px-2" />
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Slot</Label>
              <Select
                value={String(form.slot_minutes)}
                onValueChange={(value) => setForm((prev) => ({ ...prev, slot_minutes: Number(value) }))}
              >
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SLOTS.map((minutes) => (
                    <SelectItem key={minutes} value={String(minutes)}>
                      {minutes} min
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="facility-capacity" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
                Capacity
              </Label>
              <Input id="facility-capacity" type="number" min="1" value={form.capacity} onChange={set("capacity")} className="tabular h-11" />
            </div>
          </div>

          <div className="space-y-2">
            <Label className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">Status</Label>
            <Select value={form.status} onValueChange={(value) => setForm((prev) => ({ ...prev, status: value }))}>
              <SelectTrigger className="h-11">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {STATUSES.map((status) => (
                  <SelectItem key={status.value} value={status.value}>
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="facility-image" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Photo URL
            </Label>
            <Input id="facility-image" value={form.image_url} onChange={set("image_url")} placeholder="https://…" className="h-11" />
          </div>

          <div className="space-y-2">
            <Label htmlFor="facility-description" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              Description
            </Label>
            <Textarea id="facility-description" value={form.description} onChange={set("description")} rows={3} maxLength={500} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="facility-notes" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
              House rules
            </Label>
            <Textarea id="facility-notes" value={form.notes} onChange={set("notes")} rows={2} maxLength={400} placeholder="Non-marking shoes only…" />
          </div>

          {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-[13px] font-medium text-destructive">{error}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" className="h-11 rounded-full px-5" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit" className="h-11 rounded-full px-6" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {facility ? "Save changes" : "Create facility"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}