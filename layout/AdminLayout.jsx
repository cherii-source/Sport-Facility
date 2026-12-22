import { Link } from "@tanstack/react-router";
import { ArrowLeft, CalendarRange, LayoutDashboard, LogOut, MapPin, UserRound } from "lucide-react";
import Logo from "@/components/brand/Logo";
import { useAuth } from "@/lib/AuthContext";
import { cn } from "@/lib/utils";

const LINKS = [
  { to: "/admin", label: "Today's schedule", icon: LayoutDashboard, exact: true },
  { to: "/admin/facilities", label: "Facilities", icon: MapPin, exact: false },
  { to: "/admin/reports", label: "Monthly report", icon: CalendarRange, exact: false },
];

const item = "flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[13.5px] font-semibold text-muted-foreground transition hover:bg-secondary hover:text-foreground";

export default function AdminLayout({ children }) {
  const { user, logout } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-background lg:flex-row">
      <aside className="border-b border-border bg-card lg:sticky lg:top-0 lg:h-screen lg:w-[268px] lg:shrink-0 lg:border-b-0 lg:border-r">
        <div className="flex items-center justify-between px-4 py-4 sm:px-6 lg:px-5">
          <Link to="/admin">
            <Logo />
          </Link>
          <span className="flex items-center gap-2">
            <span className="rounded-full bg-primary/10 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
              Admin
            </span>
            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              className="grid h-8 w-8 place-items-center rounded-full border border-border text-primary lg:hidden"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </span>
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:mt-2 lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-3">
          {LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: link.exact }}
              className={cn(item, "shrink-0")}
              activeProps={{ className: cn(item, "shrink-0 bg-foreground text-background hover:bg-foreground hover:text-background") }}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="mt-auto hidden border-t border-border px-3 py-3 lg:block">
          <Link to="/" className={item}>
            <ArrowLeft className="h-4 w-4" /> Student view
          </Link>
          <Link to="/account" className={item}>
            <UserRound className="h-4 w-4" /> {user?.full_name || "My profile"}
          </Link>
          <button type="button" onClick={logout} className={cn(item, "w-full text-primary hover:bg-primary/5 hover:text-primary")}>
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
    </div>
  );
}