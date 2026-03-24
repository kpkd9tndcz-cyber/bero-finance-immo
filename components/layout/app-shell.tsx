"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppDataProvider, useAppDataContext } from "@/components/providers/app-data-provider";
import { navigationItems } from "@/components/layout/navigation";

function ShellFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { resetDemoData } = useAppDataContext();

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen max-w-[1600px]">
        <aside className="glass-panel sticky top-0 hidden h-screen w-72 shrink-0 flex-col justify-between overflow-y-auto rounded-r-[2rem] px-6 py-8 md:flex">
          <div className="space-y-8">
            <div className="space-y-3">
              <p className="text-sm uppercase tracking-[0.3em] text-[var(--secondary)]">
                BERO Finance Immo
              </p>
              <div>
                <h1 className="text-3xl font-semibold text-[var(--primary-strong)]">
                  Pilotage patrimonial
                </h1>
                <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                  Budget, valeur nette, immeubles locatifs et scenarios compares.
                </p>
              </div>
            </div>

            <nav className="space-y-2 pr-1">
              {navigationItems.map((item) => {
                const active = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`block rounded-2xl px-4 py-3 text-sm font-medium transition ${
                      active
                        ? "bg-[var(--primary)] text-white shadow-lg"
                        : "text-[var(--foreground)] hover:bg-white/70"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <button
            type="button"
            onClick={resetDemoData}
            className="rounded-2xl border border-[var(--border)] bg-white/70 px-4 py-3 text-sm font-medium text-[var(--primary-strong)] transition hover:bg-white"
          >
            Recharger les donnees demo
          </button>
        </aside>

        <main className="flex-1 px-4 pb-28 pt-4 sm:px-6 md:px-8 md:pb-8 md:pt-8">
          <div className="mb-6 space-y-4 md:hidden">
            <div className="glass-panel rounded-[1.75rem] px-5 py-5">
              <p className="text-xs uppercase tracking-[0.28em] text-[var(--secondary)]">
                BERO Finance Immo
              </p>
              <h1 className="mt-3 text-2xl font-semibold text-[var(--primary-strong)]">
                Pilotage patrimonial
              </h1>
              <p className="mt-2 text-sm leading-6 text-[var(--muted)]">
                Budget, valeur nette, immeubles locatifs et scenarios compares.
              </p>
            </div>

            <nav className="glass-panel sticky top-3 z-40 overflow-x-auto rounded-[1.75rem] px-2 py-2">
              <div className="flex min-w-max gap-2">
                {navigationItems.map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                        active
                          ? "bg-[var(--primary)] text-white shadow-lg"
                          : "bg-white/60 text-[var(--foreground)]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </nav>
          </div>

          {children}
        </main>
      </div>

      <nav className="glass-panel fixed inset-x-4 bottom-4 z-50 overflow-x-auto rounded-[1.75rem] px-2 py-2 md:hidden">
        <div className="flex min-w-max gap-1">
          {navigationItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`min-w-[88px] rounded-2xl px-2 py-3 text-center text-xs font-semibold transition ${
                  active ? "bg-[var(--primary)] text-white" : "text-[var(--muted)]"
                }`}
              >
                {item.shortLabel}
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppDataProvider>
      <ShellFrame>{children}</ShellFrame>
    </AppDataProvider>
  );
}
