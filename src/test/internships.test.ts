import { describe, expect, it } from "vitest";
import {
  isExampleLink,
  isSafeLink,
  normalizeApplicationStatus,
  normalizeDetails,
  normalizeInternshipRecord,
  samples,
  sortInternships,
  type Internship,
} from "@/lib/internships";

describe("Internship rules", () => {
  it("marks all absent details as Not mentioned rather than inventing them", () => {
    expect(normalizeDetails({ company: " ", position: "", link: "", deadline: "" })).toEqual({
      company: "Not mentioned",
      position: "Not mentioned",
      link: "Not mentioned",
      deadline: "Not mentioned",
    });
  });
  it("sorts valid dates first and leaves missing or invalid deadlines at the bottom", () => {
    const records: Internship[] = [
      "Not mentioned",
      "2027-01-08",
      "not-a-date",
      "2026-12-18",
      "2026-02-30",
      "",
    ].map((deadline, i) => ({
      id: String(i),
      company: "Demo",
      position: "Intern",
      link: "Not mentioned",
      deadline,
      demo: true,
      status: "Not Applied",
    }));
    expect(sortInternships(records).map((r) => r.deadline)).toEqual([
      "2026-12-18",
      "2027-01-08",
      "Not mentioned",
      "not-a-date",
      "2026-02-30",
      "",
    ]);
    expect(records.map((record) => record.deadline)).toEqual([
      "Not mentioned",
      "2027-01-08",
      "not-a-date",
      "2026-12-18",
      "2026-02-30",
      "",
    ]);
  });
  it("provides exactly three fictional samples covering complete and missing data", () => {
    expect(samples).toHaveLength(3);
    expect(samples.every((s) => s.demo)).toBe(true);
    expect(samples.some((s) => s.details.deadline && s.details.link)).toBe(true);
    expect(samples.some((s) => !s.details.deadline)).toBe(true);
    expect(samples.some((s) => !s.details.link)).toBe(true);
  });
  it("permits only complete http or https application links without credentials", () => {
    expect(isSafeLink("https://company.example/apply")).toBe(true);
    expect(isSafeLink("http://company.example/apply")).toBe(true);
    expect(isSafeLink("javascript:alert(1)")).toBe(false);
    expect(isSafeLink("company.example")).toBe(false);
    expect(isSafeLink("https://user:password@company.example/apply")).toBe(false);
    expect(isSafeLink("https://user@company.example/apply")).toBe(false);
  });
  it("normalizes missing or unknown statuses to Not Applied and preserves Applied", () => {
    expect(normalizeApplicationStatus(undefined)).toBe("Not Applied");
    expect(normalizeApplicationStatus("unknown")).toBe("Not Applied");
    expect(normalizeApplicationStatus("Applied")).toBe("Applied");
  });
  it("migrates legacy records and rejects malformed rows", () => {
    const legacy = {
      id: "legacy",
      company: "Northstar",
      position: "Product Design Intern",
      link: "https://careers.northstar.example/internships",
      deadline: "2026-12-18",
      demo: true,
    };
    expect(normalizeInternshipRecord(legacy)).toEqual({ ...legacy, status: "Not Applied" });
    expect(normalizeInternshipRecord({ ...legacy, status: "Applied" })?.status).toBe("Applied");
    expect(normalizeInternshipRecord({ ...legacy, company: 42 })).toBeNull();
    expect(normalizeInternshipRecord(null)).toBeNull();
  });
  it("identifies reserved .example hosts as fictional, never live links", () => {
    expect(isExampleLink("https://careers.northstar.example/internships")).toBe(true);
    expect(isExampleLink("https://careers.northstar.org/internships")).toBe(false);
  });
});