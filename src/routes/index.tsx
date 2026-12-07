import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  Check,
  CheckCheck,
  ImagePlus,
  Link2,
  LockKeyhole,
  Sparkles,
  Upload,
  BriefcaseBusiness,
} from "lucide-react";
import { AppShell, DemoNotice } from "@/components/app-shell";
import { Button } from "@/components/ui/button";
import { useInternships } from "@/components/internship-provider";
import { blankDetails, samples } from "@/lib/internships";
import { parseFlyerDetails } from "@/lib/flyer-parser";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Upload a Flyer | Flyer-to-Schedule" },
      {
        name: "description",
        content:
          "Upload an internship flyer or try a fictional sample to organize your next opportunity.",
      },
      { property: "og:title", content: "Upload a Flyer | Flyer-to-Schedule" },
      {
        property: "og:description",
        content: "From scattered flyers to an organized internship list.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const progressLabels: Record<string, string> = {
  "loading tesseract core": "Downloading OCR engine",
  "initializing api": "Preparing OCR engine",
  "loading language traineddata": "Downloading English language data",
  "initializing tesseract": "Preparing English OCR",
  "recognizing text": "Reading flyer",
};

function Index() {
  const { selected, select } = useInternships();
  const navigate = useNavigate();
  const input = useRef<HTMLInputElement>(null);
  const operation = useRef(0);
  const busy = useRef(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [progressLabel, setProgressLabel] = useState("Preparing on-device OCR");

  useEffect(
    () => () => {
      operation.current += 1;
      busy.current = false;
    },
    [],
  );

  function chooseFile(file: File | undefined) {
    if (!file || busy.current) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      setError("Please choose a JPG, PNG, or WEBP image.");
      return;
    }
    const current = ++operation.current;
    busy.current = true;
    setError("");
    setReading(true);
    const reader = new FileReader();
    reader.onload = () => {
      if (operation.current !== current) return;
      if (typeof reader.result === "string")
        select({
          image: reader.result,
          name: file.name,
          demo: false,
          details: { ...blankDetails },
        });
      busy.current = false;
      setReading(false);
    };
    reader.onerror = () => {
      if (operation.current !== current) return;
      setError("This image could not be opened. Please try another file.");
      busy.current = false;
      setReading(false);
    };
    reader.readAsDataURL(file);
  }

  async function extractInformation() {
    if (!selected || busy.current) return;
    if (selected.demo) {
      await navigate({ to: "/results" });
      return;
    }
    const flyer = selected;
    const current = ++operation.current;
    busy.current = true;
    setError("");
    setExtracting(true);
    setProgress(0);
    setProgressLabel("Preparing on-device OCR");
    try {
      const { recognizeFlyer } = await import("@/lib/ocr");
      const text = await recognizeFlyer(flyer.image, (update) => {
        if (operation.current !== current) return;
        setProgress(Math.max(0, Math.min(100, Math.round(update.progress * 100))));
        setProgressLabel(progressLabels[update.status] ?? "Preparing on-device OCR");
      });
      if (operation.current !== current) return;
      const details = parseFlyerDetails(text);
      const hasText = /[a-z0-9]{2}/i.test(text);
      const status = !hasText
        ? "empty"
        : Object.values(details).some((value) => !value)
          ? "partial"
          : "complete";
      select({ ...flyer, details, ocr: { status } });
      await navigate({ to: "/results" });
    } catch {
      if (operation.current !== current) return;
      select({ ...flyer, details: { ...blankDetails }, ocr: { status: "failed" } });
      setError(
        "On-device OCR could not read this flyer. Check your connection or content blocker for the OCR downloads, or try a clearer image. You can still enter the details manually.",
      );
    } finally {
      if (operation.current === current) {
        busy.current = false;
        setExtracting(false);
      }
    }
  }

  const isBusy = reading || extracting;
  return (
    <AppShell>
      <div className="eyebrow">
        <Sparkles size={13} />
        Your next chapter starts here
      </div>
      <h1>A flyer today. An opportunity tomorrow.</h1>
      <p className="page-description">
        Keep the opportunities. Lose the scattered screenshots.
        <br />
        Turn your internship flyers into one organized list.
      </p>
      <div className="upload-layout">
        <div>
          <div
            className={`drop-zone ${dragging ? "dragging" : ""}`}
            aria-busy={isBusy}
            onDragOver={(e) => {
              e.preventDefault();
              if (!isBusy) setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              chooseFile(e.dataTransfer.files[0]);
            }}
          >
            {selected ? (
              <>
                <img
                  className="selected-preview"
                  src={selected.image}
                  alt={`Selected flyer: ${selected.name}`}
                />
                <div className="selection-label">
                  <Check size={14} />
                  {selected.name}
                  {selected.demo && <span className="demo-badge">DEMO DATA</span>}
                </div>
                <Button
                  variant="link"
                  size="sm"
                  disabled={isBusy}
                  onClick={() => input.current?.click()}
                >
                  Choose a different image
                </Button>
              </>
            ) : (
              <>
                <span className="upload-symbol">
                  <ImagePlus size={25} strokeWidth={1.6} />
                </span>
                <h2>Drop your internship flyer here</h2>
                <p>or choose a screenshot from your device</p>
                <Button variant="outline" disabled={isBusy} onClick={() => input.current?.click()}>
                  <Upload />
                  Choose image
                </Button>
                <span className="file-types">JPG, PNG, or WEBP</span>
              </>
            )}
            <input
              ref={input}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              hidden
              aria-label="Upload internship flyer"
              disabled={isBusy}
              onChange={(e) => {
                chooseFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </div>
          {extracting && (
            <div className="ocr-progress" role="status" aria-live="polite">
              <div>
                <span>{progressLabel}…</span>
                <span>{progress}%</span>
              </div>
              <progress max={100} value={progress} aria-label="On-device OCR progress" />
            </div>
          )}
          {error && (
            <div className="error-banner" role="alert">
              <p>{error}</p>
              {selected && !selected.demo && selected.ocr?.status === "failed" && (
                <Button variant="link" size="sm" onClick={() => navigate({ to: "/results" })}>
                  Review and enter manually
                  <ArrowRight />
                </Button>
              )}
            </div>
          )}
          <div className="upload-action">
            <span>
              <LockKeyhole size={13} />
              On-device OCR · nothing uploaded
            </span>
            <Button disabled={!selected || isBusy} onClick={extractInformation}>
              {reading ? "Opening image…" : extracting ? "Reading flyer…" : "Extract Information"}
              <ArrowRight />
            </Button>
          </div>
        </div>
        <aside className="side-note">
          <h2>Small details. Big possibilities.</h2>
          <p className="page-description">The essentials, all in one place.</p>
          <div className="detail-list">
            {[
              [Building2, "Company name"],
              [BriefcaseBusiness, "Internship position"],
              [Link2, "Application link"],
              [CalendarDays, "Application deadline"],
            ].map(([Icon, text]) => {
              const ItemIcon = Icon as typeof Building2;
              return (
                <div className="detail-item" key={String(text)}>
                  <ItemIcon size={17} strokeWidth={1.6} />
                  <span>{String(text)}</span>
                </div>
              );
            })}
          </div>
          <p>
            Review each detail before saving.
            <br />
            Something missing? We’ll mark it <strong>“Not mentioned”</strong> — never make it up.
          </p>
        </aside>
      </div>
      <section className="samples-section">
        <div className="section-heading">
          <h2>No flyer handy? Try a sample.</h2>
          <span className="demo-badge">DEMO DATA</span>
        </div>
        <div className="samples-grid">
          {samples.map((sample) => (
            <Button
              variant="ghost"
              className="sample-button"
              key={sample.name}
              disabled={isBusy}
              data-selected={selected?.name === sample.name}
              onClick={() => {
                if (!busy.current) {
                  select(sample);
                  setError("");
                }
              }}
              aria-label={`Select ${sample.name} sample flyer`}
              aria-pressed={selected?.name === sample.name}
            >
              <div className="sample-art">
                <img src={sample.image} alt={`${sample.name} fictional internship flyer`} />
              </div>
              <div className="sample-caption">
                <div>
                  <strong>{sample.name}</strong>
                  <small>{sample.details.position}</small>
                </div>
                {selected?.name === sample.name ? (
                  <CheckCheck size={17} />
                ) : (
                  <ArrowRight size={16} />
                )}
              </div>
            </Button>
          ))}
        </div>
      </section>
      <DemoNotice />
    </AppShell>
  );
}