import { createFileRoute, Link } from "@tanstack/react-router";
import { BriefcaseBusiness, Check, ExternalLink, List, Plus, Trash2 } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { useInternships } from "@/components/internship-provider";
import { Button } from "@/components/ui/button";
import {
  formatDeadline,
  isExampleLink,
  isSafeLink,
  NOT_MENTIONED,
  sortInternships,
} from "@/lib/internships";

export const Route = createFileRoute("/internships")({
  validateSearch: (search: Record<string, unknown>): { saved?: boolean } =>
    search["saved"] === true || search["saved"] === "true" ? { saved: true } : {},
  head: () => ({
    meta: [
      { title: "My Internships | Flyer-to-Schedule" },
      {
        name: "description",
        content:
          "Your saved internship opportunities, organized by application deadline on this device.",
      },
      { property: "og:title", content: "My Internships | Flyer-to-Schedule" },
      {
        property: "og:description",
        content: "Keep internship opportunities and deadlines together.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Internships,
});
function Internships() {
  const { records, remove, toggleStatus, ready } = useInternships();
  const { saved } = Route.useSearch();
  return (
    <AppShell>
      <div className="list-heading">
        <div>
          <div className="eyebrow">
            <BriefcaseBusiness size={13} />
            Room for your next opportunity
          </div>
          <h1>My Internships</h1>
          <p className="page-description">
            Your opportunities, together. Your next step, a little clearer.
          </p>
        </div>
        <Button asChild>
          <Link to="/">
            <Plus />
            Add a flyer
          </Link>
        </Button>
      </div>
      {saved && records.length > 0 && (
        <div role="status" className="saved-banner">
          <Check size={17} />
          Internship saved on this device.
        </div>
      )}
      {!ready ? (
        <p className="page-description" role="status">
          Loading your saved internships…
        </p>
      ) : records.length === 0 ? (
        <div className="empty-state">
          <span className="upload-symbol">
            <List size={26} />
          </span>
          <h2>A fresh start for your internship search.</h2>
          <p>No internships saved yet. Add your first flyer, or try a sample to get started.</p>
          <Button asChild>
            <Link to="/">
              <Plus />
              Upload a flyer
            </Link>
          </Button>
        </div>
      ) : (
        <>
          <div className="list-meta">
            <span>
              {records.length} saved {records.length === 1 ? "opportunity" : "opportunities"}
            </span>
            <span>Earliest deadlines first</span>
          </div>
          <div>
            {sortInternships(records).map((record) => (
              <article className="internship-record" key={record.id}>
                <div className="company-monogram">{record.company.slice(0, 1)}</div>
                <div>
                  <h2 className="record-company">
                    {record.company}
                    {record.demo && <span className="demo-badge">DEMO DATA</span>}
                  </h2>
                  <p className="record-position">{record.position}</p>
                  {record.link === NOT_MENTIONED || !isSafeLink(record.link) ? (
                    <p className="field-note">Application link: Not mentioned</p>
                  ) : record.demo || isExampleLink(record.link) ? (
                    <p className="field-note">
                      {record.demo ? "Demo application link" : "Fictional application link"}:{" "}
                      {record.link}
                      <br />
                      Fictional link · not an active application page
                    </p>
                  ) : (
                    <a
                      className="record-link"
                      href={record.link}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Application link
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
                <div className="record-actions">
                  <Button
                    type="button"
                    variant={record.status === "Applied" ? "default" : "outline"}
                    size="sm"
                    className="application-status"
                    aria-pressed={record.status === "Applied"}
                    aria-label={`${record.company} application status: ${record.status}. Activate to mark as ${record.status === "Applied" ? "Not Applied" : "Applied"}.`}
                    onClick={() => toggleStatus(record.id)}
                  >
                    {record.status === "Applied" && <Check aria-hidden="true" />}
                    {record.status}
                  </Button>
                  <div className="deadline-cell">
                    <span>Application deadline</span>
                    {formatDeadline(record.deadline)}
                  </div>
                </div>
                <Button
                  variant="ghost"
                  size="icon"
                  title={`Delete ${record.company} internship`}
                  aria-label={`Delete ${record.company} internship`}
                  onClick={() => remove(record.id)}
                >
                  <Trash2 size={17} />
                </Button>
              </article>
            ))}
          </div>
        </>
      )}
      <p className="field-note mt-6">
        Saved only in this browser on this device. Clearing browser data removes your saved
        internships.
      </p>
    </AppShell>
  );
}