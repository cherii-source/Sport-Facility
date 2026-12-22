import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

const TYPES = [
  { value: "student", label: "Student" },
  { value: "lecturer", label: "Lecturer" },
  { value: "staff", label: "Staff" },
];

export default function ProfileForm({ onSaved }) {
  const { user, refresh } = useAuth();
  const [form, setForm] = useState({ binusian_id: "", member_type: "student", study_program: "", phone: "" });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!user) return;
    setForm({
      binusian_id: user.binusian_id || "",
      member_type: user.member_type || "student",
      study_program: user.study_program || "",
      phone: user.phone || "",
    });
  }, [user]);

  const update = (key) => (event) => setForm((prev) => ({ ...prev, [key]: event.target.value }));

  async function save(event) {
    event.preventDefault();
    setMessage("");
    setError("");
    if (!form.binusian_id.trim()) {
      setError("Enter your Binusian ID so the venue staff can verify you.");
      return;
    }
    setSaving(true);
    try {
      await base44.auth.updateMe({
        binusian_id: form.binusian_id.trim(),
        member_type: form.member_type,
        study_program: form.study_program.trim(),
        phone: form.phone.trim(),
      });
      await refresh();
      setMessage("Profile saved.");
      onSaved?.();
    } catch (err) {
      setError(err?.message || "We couldn't save your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-5">
      <div className="space-y-2">
        <Label className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">I am a</Label>
        <div className="flex gap-2">
          {TYPES.map((type) => (
            <button
              key={type.value}
              type="button"
              onClick={() => setForm((prev) => ({ ...prev, member_type: type.value }))}
              className={cn(
                "flex-1 rounded-xl border px-3 py-2.5 text-[13px] font-semibold transition",
                form.member_type === type.value
                  ? "border-foreground bg-foreground text-background"
                  : "border-border bg-card hover:border-foreground/30",
              )}
            >
              {type.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="binusian-id" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
          Binusian ID
        </Label>
        <Input
          id="binusian-id"
          value={form.binusian_id}
          onChange={update("binusian_id")}
          placeholder={form.member_type === "student" ? "e.g. 2602123456" : "e.g. NIK / employee ID"}
          className="tabular h-11"
          maxLength={40}
        />
        <p className="text-[11px] text-muted-foreground">Printed on your booking and checked at the venue counter.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="study-program" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Study program / unit
          </Label>
          <Input
            id="study-program"
            value={form.study_program}
            onChange={update("study_program")}
            placeholder="Computer Science"
            className="h-11"
            maxLength={80}
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="phone" className="text-[11px] font-bold uppercase tracking-[0.14em] text-muted-foreground">
            Phone
          </Label>
          <Input
            id="phone"
            value={form.phone}
            onChange={update("phone")}
            placeholder="0812…"
            className="h-11"
            maxLength={30}
          />
        </div>
      </div>

      {error && <p className="rounded-lg bg-destructive/10 px-3 py-2 text-[13px] font-medium text-destructive">{error}</p>}
      {message && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-[13px] font-medium text-emerald-700">{message}</p>}

      <Button type="submit" className="h-11 w-full sm:w-auto sm:px-6" disabled={saving}>
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
        {saving ? "Saving…" : "Save profile"}
      </Button>
    </form>
  );
}