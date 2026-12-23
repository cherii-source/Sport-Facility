import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import FacilityFormDialog from "@/components/admin/FacilityFormDialog";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Image } from "@/components/ui/image";
import { base44 } from "@/api/base44Client";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authed/admin/facilities")({
  ssr: false,
  head: () => ({ meta: [{ title: "Facilities — BINUS Sport Admin" }] }),
  component: AdminFacilities,
});

const STATUS_TONE = {
  available: "bg-emerald-50 text-emerald-700",
  maintenance: "bg-amber-50 text-amber-800",
  closed: "bg-rose-50 text-rose-700",
};

function AdminFacilities() {
  const queryClient = useQueryClient();
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);

  const { data = [], isLoading } = useQuery({
    queryKey: ["facilities"],
    queryFn: () => base44.entities.Facility.list(),
  });

  const facilities = [...data].sort((a, b) => a.name.localeCompare(b.name));

  function openForm(facility) {
    setEditing(facility ?? null);
    setFormOpen(true);
  }

  async function remove() {
    if (!deleting) return;
    try {
      await base44.entities.Facility.delete(deleting.id);
      queryClient.invalidateQueries({ queryKey: ["facilities"] });
      toast.success(`${deleting.name} removed`);
      setDeleting(null);
    } catch (error) {
      toast.error(error?.message || "We couldn't remove that facility.");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary">Sport center</p>
          <h1 className="mt-1.5 font-heading text-[1.8rem] font-extrabold tracking-[-0.03em] sm:text-[2.1rem]">Facilities</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Opening hours, slot length and status control what students can book.
          </p>
        </div>
        <Button className="h-10 rounded-full px-5" onClick={() => openForm(null)}>
          <Plus className="mr-1.5 h-4 w-4" /> Add facility
        </Button>
      </div>

      {isLoading ? (
        <div className="mt-6 grid h-40 place-items-center rounded-[1.15rem] border border-border bg-card">
          <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
        </div>
      ) : facilities.length === 0 ? (
        <div className="mt-6 rounded-[1.15rem] border border-dashed border-border bg-card/60 px-6 py-14 text-center">
          <p className="font-heading text-base font-bold">No facilities yet</p>
          <p className="mt-1 text-sm text-muted-foreground">Add the first venue to open bookings.</p>
        </div>
      ) : (
        <div className="mt-6 grid gap-3">
          {facilities.map((facility) => (
            <div
              key={facility.id}
              className="flex flex-wrap items-center gap-4 rounded-[1.15rem] border border-border/80 bg-card p-3 sm:flex-nowrap"
            >
              <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-muted">
                {facility.image_url ? (
                  <Image src={facility.image_url} alt={facility.name} fittingType="fill" className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full bg-gradient-to-br from-secondary to-accent" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate font-heading text-[15px] font-bold">{facility.name}</h3>
                  <span
                    className={cn(
                      "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.1em]",
                      STATUS_TONE[facility.status] ?? STATUS_TONE.available,
                    )}
                  >
                    {facility.status}
                  </span>
                </div>
                <p className="mt-1 truncate text-[12.5px] text-muted-foreground">
                  {facility.sport_type} · {facility.location || "Campus area"} · {facility.open_time}–{facility.close_time} ·{" "}
                  {facility.slot_minutes || 60}-min slots · {facility.capacity || "—"} people
                </p>
              </div>

              <div className="ml-auto flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => openForm(facility)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border px-3 text-[12.5px] font-semibold transition hover:border-foreground/30"
                >
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(facility)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[12.5px] font-semibold text-primary transition hover:bg-primary/5"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <FacilityFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        facility={editing}
        onSaved={() => {
          queryClient.invalidateQueries({ queryKey: ["facilities"] });
          toast.success(editing ? "Facility updated" : "Facility created");
        }}
      />

      <AlertDialog open={!!deleting} onOpenChange={(open) => !open && setDeleting(null)}>
        <AlertDialogContent className="rounded-[1.25rem]">
          <AlertDialogHeader>
            <AlertDialogTitle>Remove {deleting?.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              The facility disappears from the booking list. Existing bookings stay in your reports.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-full">Keep it</AlertDialogCancel>
            <AlertDialogAction className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90" onClick={remove}>
              Remove facility
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
