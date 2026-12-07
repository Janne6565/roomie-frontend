import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/features/theme/ThemeToggle";
import { AccountButton } from "./AccountButton";

export function AppHeader({ children }: { readonly children?: ReactNode }) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-line bg-surface px-8 py-3.5 max-sm:px-4">
      <Link to="/apartments" className="text-ink no-underline">
        <Logo />
      </Link>
      {children}
      <div className="flex items-center gap-2.5">
        <span className="rounded-xl border border-line">
          <ThemeToggle />
        </span>
        <AccountButton />
      </div>
    </header>
  );
}
