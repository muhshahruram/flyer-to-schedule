import { Link, useLocation } from "@tanstack/react-router";
import { ArrowUpRight, FileStack, LockKeyhole, Upload, List, Check, ScanLine } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { useInternships } from "./internship-provider";

export function AppShell({ children }: { children: ReactNode }) {
  const { records, error } = useInternships();
  const pathname = useLocation({ select: (location) => location.pathname });
  const current = pathname === "/results" ? 2 : pathname === "/internships" ? 3 : 1;
  return (
    <div className="app-frame">
      <header className="app-header">
        <div className="header-inner">
          <Link to="/" className="brand">
            <span className="brand-symbol">
              <FileStack size={22} />
            </span>
            <span>
              Flyer<span className="brand-connector">-to-</span>Schedule
              <span className="brand-dot">.</span>
            </span>
          </Link>
          <nav aria-label="Main navigation">
            <Button asChild variant={current === 1 ? "secondary" : "ghost"}>
              <Link to="/">
                <Upload />
                Upload<span className="desktop-label"> a flyer</span>
              </Link>
            </Button>
            <Button asChild variant={current === 3 ? "secondary" : "ghost"}>
              <Link to="/internships">
                <List />
                My Internships<span className="nav-count">{records.length}</span>
              </Link>
            </Button>
          </nav>
        </div>
      </header>
      <main className="main-content">
        <div className="journey" aria-label="Progress">
          <span className={current === 1 ? "journey-step active" : "journey-step"}>
            <span className="step-number">{current > 1 ? <Check size={12} /> : "1"}</span>Upload
            flyer
          </span>
          <span className="step-line" />
          <span className={current === 2 ? "journey-step active" : "journey-step"}>
            <span className="step-number">2</span>Review details
          </span>
          <span className="step-line" />
          <span className={current === 3 ? "journey-step active" : "journey-step"}>
            <span className="step-number">3</span>My internships
          </span>
        </div>
        {error && (
          <div role="alert" className="error-banner">
            {error}
          </div>
        )}
        {children}
      </main>
      <footer className="app-footer">
        <span>
          <LockKeyhole size={14} />
          Saved on this device. No account needed.
        </span>
        <span>
          Less scattered. More prepared.
          <ArrowUpRight size={14} />
        </span>
      </footer>
    </div>
  );
}
export function DemoNotice() {
  return (
    <div className="demo-notice">
      <ScanLine size={19} />
      <p>
        <strong>A little transparency</strong>
        <br />
        Sample extraction is simulated. Custom flyer OCR runs on your device; images and recognized
        text are never uploaded. The OCR engine and English language data are downloaded from public
        CDNs, so first use needs internet access unless they are cached.
      </p>
    </div>
  );
}