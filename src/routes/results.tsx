import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowLeft, Check, ScanLine, TriangleAlert } from "lucide-react";
import { AppShell, DemoNotice } from "@/components/app-shell";
import { useInternships } from "@/components/internship-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  blankDetails,
  isExampleLink,
  isSafeLink,
  normalizeDetails,
  NOT_MENTIONED,
  type Details,
} from "@/lib/internships";

export const Route = createFileRoute("/results")({
  head: () => ({
    meta: [
      { title: "Review Details | Flyer-to-Schedule" },
      {
        name: "description",
        content:
          "Review and edit the company, position, link, and deadline before saving an internship.",
      },
      { property: "og:title", content: "Review Details | Flyer-to-Schedule" },
      {
        property: "og:description",
        content: "Keep accurate internship details. Never invent missing information.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Results,
});
function Results() {
  const { selected, save, select, ready } = useInternships();
  const navigate = useNavigate();
  const [details, setDetails] = useState<Details>(() => ({
    ...(selected?.details ?? blankDetails),
  }));
  const [error, setError] = useState("");
  if (!selected)
    return (
      <AppShell>
        <div className="empty-state">
          <span className="upload-symbol">
            <ScanLine />
          </span>
          <h2>A flyer first, then the details.</h2>
          <p>Choose an image or a sample flyer to review an opportunity.</p>
          <Button asChild>
            <Link to="/">
              <ArrowLeft />
              Upload a flyer
            </Link>
          </Button>
        </div>
      </AppShell>
    );
  const ocr = selected.ocr;
  const autoExtracted = !selected.demo && ocr && ocr.status !== "failed";
  const description = selected.demo
    ? "Your sample details are ready. Give them a quick review before saving."
    : autoExtracted
      ? "Auto-extracted with on-device OCR. Please check each detail."
      : ocr?.status === "failed"
        ? "On-device OCR could not extract this flyer. Please enter the details manually."
        : "OCR has not been run for this flyer. Enter the details manually below.";
  const warning =
    ocr?.status === "empty"
      ? "We couldn’t read any useful text from this flyer. You can still enter all the details manually below."
      : ocr?.status === "partial"
        ? "OCR found only some details. Check every value and fill in anything that is blank or unclear."
        : ocr?.status === "failed"
          ? "No fields were filled automatically. Nothing was uploaded; you can safely enter the details yourself."
          : "";
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    const link = details.link.trim();
    if (link && link !== NOT_MENTIONED && !isSafeLink(link)) {
      setError(
        "Please enter a complete application link starting with https:// or http://, or leave it blank.",
      );
      return;
    }
    if (
      save({
        ...normalizeDetails(details),
        id: crypto.randomUUID(),
        demo: selected.demo,
        status: "Not Applied",
      })
    ) {
      select(null);
      navigate({ to: "/internships", search: { saved: true } });
    }
  }
  return (
    <AppShell>
      <div className="eyebrow">
        <ScanLine size={13} />
        {selected.demo
          ? "Simulated sample extraction"
          : autoExtracted
            ? "On-device OCR"
            : "Manual entry"}
      </div>
      <h1>Make the details yours.</h1>
      <p className="page-description">{description}</p>
      {warning && (
        <div className="ocr-warning" role="status">
          <TriangleAlert size={18} />
          <p>{warning}</p>
        </div>
      )}
      <div className="review-layout">
        <div>
          <img
            className="review-image"
            src={selected.image}
            alt={`${selected.name} flyer to review`}
          />
          {selected.demo && (
            <p className="field-note">
              <span className="demo-badge">DEMO DATA</span> Fictional opportunity; application links
              are not real.
            </p>
          )}
        </div>
        <form className="review-form" onSubmit={submit}>
          {(
            [
              { key: "company", label: "Company Name" },
              { key: "position", label: "Internship Position" },
              { key: "link", label: "Application Link" },
              { key: "deadline", label: "Application Deadline" },
            ] as const
          ).map(({ key, label }) => (
            <div key={key}>
              <label className="field-label" htmlFor={key}>
                {label}
              </label>
              <Input
                id={key}
                type={key === "deadline" ? "date" : "text"}
                placeholder={NOT_MENTIONED}
                value={details[key]}
                onChange={(e) => {
                  setDetails({ ...details, [key]: e.target.value });
                  setError("");
                }}
              />
              {key === "deadline" && !details.deadline && (
                <p className="field-note">Not mentioned</p>
              )}
              {key === "link" && details.link && (selected.demo || isExampleLink(details.link)) && (
                <p className="field-note">
                  {selected.demo
                    ? "Fictional demo link — not an active application page."
                    : "Fictional .example link — not an active application page."}
                </p>
              )}
            </div>
          ))}
          <p className="field-note">
            Leave absent or unclear details blank. They’ll be saved as “Not mentioned”.
          </p>
          {error && (
            <p className="error-banner" role="alert">
              {error}
            </p>
          )}
          <div className="form-actions">
            <Button variant="outline" type="button" onClick={() => navigate({ to: "/" })}>
              Cancel
            </Button>
            <Button type="submit" disabled={!ready}>
              <Check />
              Save to My Internships
            </Button>
          </div>
        </form>
      </div>
      <DemoNotice />
    </AppShell>
  );
}