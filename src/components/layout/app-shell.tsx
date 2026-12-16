"use client";

import { ArrowUpRight, Github } from "lucide-react";
import { Header } from "./header";
import { CommandPalette } from "./command-palette";
import { MobileSidebar, Sidebar } from "./sidebar";
import { AUTHOR, COPYRIGHT_YEAR, REPO_URL } from "@/lib/site";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <div className="app-shell-frame">
        <Sidebar />
        <div className="app-shell-column">
          <Header />
          <main id="main-content" tabIndex={-1} className="app-main">
            {children}
          </main>
          <footer className="app-footer">
            <div className="app-footer-credit">
              <span className="app-footer-mark">
                <span className="app-footer-mark-dot" /> Finora
              </span>
              <span>© {COPYRIGHT_YEAR}</span>
              <span aria-hidden>·</span>
              <a className="app-footer-author" href="https://docs.jawadiftikhar.com/docs/finora.html" target="_blank" rel="noreferrer">Documentation</a>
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
