import { Link } from "@tanstack/react-router";
import { CalendarDays, Home, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import Logo from "@/components/brand/Logo";
import { useAuth } from "@/lib/AuthContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

const navLink = "rounded-full px-3.5 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground";
const navActive = "bg-secondary text-foreground";

export default function StudentLayout({ children }) {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "admin";
  const initials = (user?.full_name || user?.email || "B").trim().slice(0, 1).toUpperCase();

  const links = [
    { to: "/", label: "Facilities", icon: Home, exact: true },
    { to: "/bookings", label: "My bookings", icon: CalendarDays, exact: false },
    ...(isAdmin ? [{ to: "/admin", label: "Admin", icon: LayoutDashboard, exact: false }] : []),
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-2 px-4 sm:px-6">
          <Link to="/" aria-label="BINUS Sport home">
            <Logo />
          </Link>

          <nav className="ml-6 hidden items-center gap-0.5 sm:flex">
            {links.map((link) => (
              <Link
                key={link.to}
                to={link.to}
                activeOptions={{ exact: link.exact }}
                className={navLink}
                activeProps={{ className: cn(navLink, navActive) }}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 text-left transition hover:border-foreground/20">
                <span className="grid h-8 w-8 place-items-center rounded-full bg-foreground text-[12px] font-bold text-background">
                  {initials}
                </span>
                <span className="hidden leading-tight sm:block">
                  <span className="block max-w-[9rem] truncate text-[13px] font-semibold">
                    {user?.full_name || "Binusian"}
                  </span>
                  <span className="block text-[10px] font-medium uppercase tracking-[0.14em] text-muted-foreground">
                    {user?.binusian_id || "No Binusian ID"}
                  </span>
                </span>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel className="space-y-1">
                  <span className="block text-[13px] font-semibold text-foreground">{user?.full_name || "Binusian"}</span>
                  <span className="block truncate text-[11px] font-normal text-muted-foreground">{user?.email}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/account" className="cursor-pointer">
                    <UserRound className="mr-2 h-4 w-4" /> My profile
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="cursor-pointer text-primary focus:text-primary">
                  <LogOut className="mr-2 h-4 w-4" /> Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-24 sm:pb-0">{children}</main>

      <footer className="mt-auto hidden border-t border-border/70 py-8 sm:block">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-6 text-xs text-muted-foreground">
          <span>BINUS Sport Center · Facility reservation</span>
          <span>Open daily 07:00 – 21:00 · Bookings close 15 minutes before a slot starts</span>
        </div>
      </footer>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-xl sm:hidden">
        <div className="mx-auto flex max-w-md items-stretch">
          {links.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              activeOptions={{ exact: link.exact }}
              className="flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-muted-foreground"
              activeProps={{ className: "flex flex-1 flex-col items-center gap-1 py-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-primary" }}
            >
              <link.icon className="h-5 w-5" />
              {link.label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}