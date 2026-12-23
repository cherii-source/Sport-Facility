import { createFileRoute } from "@tanstack/react-router";
import StudentLayout from "@/components/layout/StudentLayout";
import ProfileForm from "@/components/student/ProfileForm";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/account")({
  ssr: false,
  head: () => ({ meta: [{ title: "My profile — BINUS Sport" }] }),
  component: AccountPage,
});

function AccountPage() {
  const { user } = useAuth();

  return (
    <StudentLayout>
      <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-primary">Account</p>
        <h1 className="mt-2 font-heading text-[2rem] font-extrabold tracking-[-0.03em] sm:text-[2.4rem]">My profile</h1>
        <p className="mt-2 max-w-lg text-[14.5px] leading-relaxed text-muted-foreground">
          Your Binusian ID is printed on every booking and checked at the venue counter.
        </p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-[1.1rem] border border-border/80 bg-card px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Signed in as</p>
            <p className="mt-1 truncate text-[14px] font-semibold">{user?.email}</p>
          </div>
          <div className="rounded-[1.1rem] border border-border/80 bg-card px-4 py-3">
            <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">Access</p>
            <p className="mt-1 text-[14px] font-semibold capitalize">
              {user?.role === "admin" ? "Administrator" : "Binusian member"}
            </p>
          </div>
        </div>

        <div className="mt-4 rounded-[1.2rem] border border-border/80 bg-card p-5 sm:p-6">
          <ProfileForm />
        </div>
      </div>
    </StudentLayout>
  );
}
