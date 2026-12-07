import northstar from "@/assets/northstar.svg";
import studio from "@/assets/studio-bloom.svg";
import orbit from "@/assets/orbit-labs.svg";

export const NOT_MENTIONED = "Not mentioned";
export const STORAGE_KEY = "flyer-to-schedule:internships";
export type Details = { company: string; position: string; link: string; deadline: string };
export type ApplicationStatus = "Not Applied" | "Applied";
export type Internship = Details & { id: string; demo: boolean; status: ApplicationStatus };
export type OcrExtraction = { status: "complete" | "partial" | "empty" | "failed" };
export type Flyer = {
  image: string;
  name: string;
  demo: boolean;
  details: Details;
  ocr?: OcrExtraction;
};
export const blankDetails: Details = { company: "", position: "", link: "", deadline: "" };
export function normalizeApplicationStatus(status: unknown): ApplicationStatus {
  return status === "Applied" ? "Applied" : "Not Applied";
}
export function normalizeInternshipRecord(record: unknown): Internship | null {
  if (typeof record !== "object" || record === null) return null;
  const value = record as Record<string, unknown>;
  if (
    typeof value["id"] !== "string" ||
    typeof value["company"] !== "string" ||
    typeof value["position"] !== "string" ||
    typeof value["link"] !== "string" ||
    typeof value["deadline"] !== "string" ||
    typeof value["demo"] !== "boolean"
  )
    return null;
  return {
    id: value["id"],
    company: value["company"],
    position: value["position"],
    link: value["link"],
    deadline: value["deadline"],
    demo: value["demo"],
    status: normalizeApplicationStatus(value["status"]),
  };
}
export const samples: Flyer[] = [
  {
    image: northstar,
    name: "Northstar",
    demo: true,
    details: {
      company: "Northstar",
      position: "Product Design Intern",
      link: "https://careers.northstar.example/internships",
      deadline: "2026-12-18",
    },
  },
  {
    image: studio,
    name: "Studio Bloom",
    demo: true,
    details: {
      company: "Studio Bloom",
      position: "Marketing Intern",
      link: "https://careers.studiobloom.example/internships",
      deadline: "",
    },
  },
  {
    image: orbit,
    name: "Orbit Labs",
    demo: true,
    details: {
      company: "Orbit Labs",
      position: "Software Engineering Intern",
      link: "",
      deadline: "2027-01-08",
    },
  },
];
export function normalizeDetails(details: Details): Details {
  return {
    company: details.company.trim() || NOT_MENTIONED,
    position: details.position.trim() || NOT_MENTIONED,
    link: details.link.trim() || NOT_MENTIONED,
    deadline: details.deadline || NOT_MENTIONED,
  };
}
function deadlineTimestamp(deadline: string) {
  if (!deadline || deadline === NOT_MENTIONED) return Infinity;
  const timestamp = Date.parse(deadline);
  if (Number.isNaN(timestamp)) return Infinity;
  if (/^\d{4}-\d{2}-\d{2}$/.test(deadline)) {
    return new Date(timestamp).toISOString().slice(0, 10) === deadline ? timestamp : Infinity;
  }
  return timestamp;
}
export function sortInternships(records: Internship[]) {
  return [...records].sort((a, b) => {
    const aDate = deadlineTimestamp(a.deadline);
    const bDate = deadlineTimestamp(b.deadline);
    return aDate === bDate ? 0 : aDate - bDate;
  });
}
export function isSafeLink(link: string) {
  try {
    const url = new URL(link);
    return ["https:", "http:"].includes(url.protocol) && !url.username && !url.password;
  } catch {
    return false;
  }
}
export function isExampleLink(link: string) {
  try {
    return new URL(link).hostname.toLowerCase().endsWith(".example");
  } catch {
    return false;
  }
}
export function formatDeadline(deadline: string) {
  if (deadlineTimestamp(deadline) === Infinity) return NOT_MENTIONED;
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(deadline));
}