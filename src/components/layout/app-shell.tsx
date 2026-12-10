"use client";

import { ArrowUpRight, Github } from "lucide-react";
import { Header } from "./header";
import { CommandPalette } from "./command-palette";
import { MobileSidebar, Sidebar } from "./sidebar";
import { AUTHOR, COPYRIGHT_YEAR, REPO_URL } from "@/lib/site";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="fin-min-h-dvh">
      <a
        href="#main-content"
        className="fin-sr-only fin-focus-not-sr-only fin-focus-fixed fin-focus-left-4 fin-focus-top-4 fin-focus-z-200 fin-focus-rounded-full fin-focus-bg-ink fin-focus-px-4 fin-focus-py-2 fin-focus-text-xs fin-focus-font-bold fin-focus-text-surface"
      >
        Skip to content
      </a>
      <div className="fin-flex fin-min-h-dvh">
        <Sidebar />
        <div className="fin-flex fin-min-w-0 fin-flex-1 fin-flex-col">
          <Header />
          <main
            id="main-content"
            tabIndex={-1}
            className="fin-mx-auto fin-w-full fin-max-w-1480px fin-flex-1 fin-px-4 fin-pb-10 fin-pt-5 fin-outline-none fin-sm-px-6 fin-lg-px-8 fin-lg-pt-6"
          >
            {children}
          </main>
          <footer className="app-footer fin-no-print">
            <div className="app-footer-credit">
              <span className="app-footer-mark">
                <span className="app-footer-mark-dot" /> Finora
              </span>
              <span>© {COPYRIGHT_YEAR}</span>
              <span aria-hidden>·</span>
              <span>
                Built by{" "}
                <a
                  className="app-footer-author"
                  href={AUTHOR.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {AUTHOR.name}
                </a>
              </span>
            </div>
            <div className="app-footer-links">
              <a
                className="app-footer-link"
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
              >
                <Github size={11} /> Download source
              </a>
              <a
                className="app-footer-link"
                href={AUTHOR.url}
                target="_blank"
                rel="noreferrer"
              >
                Portfolio <ArrowUpRight size={10} />
              </a>
              <span className="app-footer-link">Local-first demo · sample data only</span>
            </div>
          </footer>
        </div>
      </div>
      <MobileSidebar />
      <CommandPalette />
    </div>
  );
}
