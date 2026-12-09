"use client";

import { ArrowUpRight, Github } from "lucide-react";
import { Header } from "./header";
import { CommandPalette } from "./command-palette";
import { MobileSidebar, Sidebar } from "./sidebar";
import { AUTHOR, REPO_URL } from "@/lib/site";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-xs focus:font-bold focus:text-surface"
      >
        Skip to content
      </a>
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          <main
            id="main-content"
            tabIndex={-1}
            className="mx-auto w-full max-w-[1480px] flex-1 px-4 pb-10 pt-5 outline-none sm:px-6 lg:px-8 lg:pt-6"
          >
            {children}
          </main>
          <footer className="app-footer no-print">
            <div className="app-footer__credit">
              <span className="app-footer__mark">
                <span className="app-footer__mark-dot" /> Finora
              </span>
              <span suppressHydrationWarning>© {new Date().getFullYear()}</span>
              <span aria-hidden>·</span>
              <span>
                Built by{" "}
                <a
                  className="app-footer__author"
                  href={AUTHOR.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {AUTHOR.name}
                </a>
              </span>
            </div>
            <div className="app-footer__links">
              <a
                className="app-footer__link"
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
              >
                <Github size={11} /> Download source
              </a>
              <a
                className="app-footer__link"
                href={AUTHOR.url}
                target="_blank"
                rel="noreferrer"
              >
                Portfolio <ArrowUpRight size={10} />
              </a>
              <span className="app-footer__link">Local-first demo · sample data only</span>
            </div>
          </footer>
        </div>
      </div>
      <MobileSidebar />
      <CommandPalette />
    </div>
  );
}
