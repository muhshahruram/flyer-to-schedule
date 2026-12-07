import { describe, expect, it } from "vitest";
import { parseFlyerDetails } from "@/lib/flyer-parser";

const NORTHSTAR_OCR = `
NORTHSTAR
INTERNSHIP PROGRAM / 2026-27
Design what comes next.
PRODUCT DESIGN
For curious minds. For new beginnings.
Apply by 18 December 2026
careers.northstar.example/internships
DEMO DATA · FICTIONAL OPPORTUNITY
`;

describe("Flyer OCR parser", () => {
  it("parses all four values from representative Northstar OCR text", () => {
    expect(parseFlyerDetails(NORTHSTAR_OCR)).toEqual({
      company: "Northstar",
      position: "Product Design Intern",
      link: "https://careers.northstar.example/internships",
      deadline: "2026-12-18",
    });
  });

  it("ignores split slogan lines when finding a standalone internship role", () => {
    const noisyText = NORTHSTAR_OCR.replace("Design what comes next.", "Design what\ncomes next.");
    expect(parseFlyerDetails(noisyText).position).toBe("Product Design Intern");
  });

  it("uses explicit company and position labels", () => {
    expect(parseFlyerDetails("Company: Acme Labs\nPosition: Data Analytics Intern").company).toBe(
      "Acme Labs",
    );
    expect(parseFlyerDetails("Role: Marketing\nSummer Internship").position).toBe(
      "Marketing Intern",
    );
  });

  it("returns absent values as blanks instead of inventing details", () => {
    expect(parseFlyerDetails("")).toEqual({ company: "", position: "", link: "", deadline: "" });
  });

  it("rejects generic flyer headings as company names or roles", () => {
    expect(
      parseFlyerDetails("INTERNSHIP PROGRAM\nAPPLICATIONS NOW OPEN\nCAREERS\nAPPLY TODAY"),
    ).toEqual({
      company: "",
      position: "",
      link: "",
      deadline: "",
    });
    expect(parseFlyerDetails("Company: Internship Program\nINTERNSHIP PROGRAM").company).toBe("");
  });

  it.each([
    ["Apply by 18 December 2026", "2026-12-18"],
    ["Deadline: Dec 18, 2026", "2026-12-18"],
    ["Applications close 18/12/2026", "2026-12-18"],
    ["Deadline 12/18/2026", "2026-12-18"],
    ["Apply before 2026-12-18", "2026-12-18"],
    ["Deadline:\n18 December 2026", "2026-12-18"],
  ])("parses an explicit calendar date from %s", (text, expected) => {
    expect(parseFlyerDetails(text).deadline).toBe(expected);
  });

  it.each([
    "Deadline 12/11/2026",
    "Apply by 18 December",
    "Deadline 31/02/2026",
    "Applications close 2026-02-30",
  ])("leaves an ambiguous, incomplete, or invalid deadline blank: %s", (text) =>
    expect(parseFlyerDetails(text).deadline).toBe(""),
  );

  it("does not guess between two different deadline dates", () => {
    expect(
      parseFlyerDetails("Deadline 18 December 2026\nApplications close 20 December 2026").deadline,
    ).toBe("");
  });

  it("preserves explicit safe links and normalizes bare domains to https", () => {
    expect(parseFlyerDetails("Apply at http://jobs.acme.test/interns").link).toBe(
      "http://jobs.acme.test/interns",
    );
    expect(parseFlyerDetails("www.acme.org/careers").link).toBe("https://www.acme.org/careers");
  });

  it("rejects placeholders, unsafe schemes, and incomplete URLs", () => {
    expect(parseFlyerDetails("javascript:alert(1)").link).toBe("");
    expect(parseFlyerDetails("https://example.com/apply").link).toBe("");
    expect(parseFlyerDetails("https://yourcompany.com/apply").link).toBe("");
    expect(parseFlyerDetails("company dot com").link).toBe("");
  });
});