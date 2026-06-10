"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  ListChecks,
  Briefcase,
  Send,
  BarChart3,
  Zap,
  Contact
} from "lucide-react";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/apply", label: "Apply", icon: Zap },
  { href: "/crm", label: "CRM", icon: Contact },
  { href: "/queue", label: "Today's Queue", icon: ListChecks },
  { href: "/jobs", label: "Job Explorer", icon: Briefcase },
  { href: "/applications", label: "Applications", icon: Send },
  { href: "/metrics", label: "Metrics", icon: BarChart3 }
];

export function Nav() {
  const pathname = usePathname();

  return (
    <aside className="flex shrink-0 flex-col gap-1 border-b border-border bg-card/40 p-3 md:h-screen md:w-60 md:border-b-0 md:border-r">
      <div className="px-3 py-4">
        <p className="text-sm font-semibold">Job Pipeline AI</p>
        <p className="text-xs text-muted-foreground">Dashboard</p>
      </div>
      <nav className="flex flex-row gap-1 overflow-x-auto md:flex-col">
        {LINKS.map(({ href, label, icon: Icon }) => {
          const active =
            href === "/"
              ? pathname === "/"
              : href === "/apply"
                ? pathname === "/apply" || pathname.startsWith("/apply/")
                : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                active
                  ? "bg-secondary text-foreground"
                  : "text-muted-foreground hover:bg-secondary/60 hover:text-foreground"
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="whitespace-nowrap">{label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
