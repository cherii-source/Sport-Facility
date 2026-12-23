import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { Loader2, ShieldAlert } from "lucide-react";
import AdminLayout from "@/components/layout/AdminLayout";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin")({
  ssr: false,
  head: () => ({ meta: [{ title: "Admin — BINUS Sport" }] }),
  component: AdminRoute,
});

function AdminRoute() {
  const { user, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="grid min-h-screen place-items-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (user?.role !== "admin") {
    return (
      <div className="grid min-h-screen place-items-center bg-background px-4">
        <div className="max-w-sm rounded-[1.3rem] border border-border bg-card px-6 py-10 text-center">
          <ShieldAlert className="mx-auto h-7 w-7 text-primary" />
          <h1 className="mt-3 font-heading text-lg font-extrabold">Administrators only</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            This area manages facilities and reports. Ask the sport center team for admin access.
          </p>
          <Link
            to="/"
            className="mt-5 inline-flex h-10 items-center rounded-full bg-foreground px-5 text-[13px] font-semibold text-background"
          >
            Back to facilities
          </Link>
        </div>
      </div>
    );
  }

  return (
    <AdminLayout>
      <Outlet />
    </AdminLayout>
  );
}
