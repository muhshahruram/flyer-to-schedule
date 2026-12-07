import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { InternshipProvider, useInternships } from "@/components/internship-provider";
import { STORAGE_KEY, type Internship } from "@/lib/internships";

const legacyRecord = {
  id: "legacy",
  company: "Northstar",
  position: "Product Design Intern",
  link: "https://careers.northstar.example/internships",
  deadline: "2026-12-18",
  demo: true,
};

function ProviderConsumer() {
  const { records, ready, error, toggleStatus } = useInternships();
  return (
    <>
      <span data-testid="ready">{String(ready)}</span>
      <span data-testid="statuses">{records.map((record) => record.status).join(",")}</span>
      <span data-testid="error">{error}</span>
      <button type="button" onClick={() => toggleStatus("legacy")}>
        Toggle legacy status
      </button>
    </>
  );
}

function renderProvider() {
  return render(
    <InternshipProvider>
      <ProviderConsumer />
    </InternshipProvider>,
  );
}

function storedRecords() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]") as Internship[];
}

describe("InternshipProvider storage and status", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("migrates legacy rows, preserves Applied, and persists the normalized records", async () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify([legacyRecord, { ...legacyRecord, id: "applied", status: "Applied" }]),
    );
    renderProvider();

    await waitFor(() => expect(screen.getByTestId("ready")).toHaveTextContent("true"));
    expect(screen.getByTestId("statuses")).toHaveTextContent("Not Applied,Applied");
    expect(storedRecords().map((record) => record.status)).toEqual(["Not Applied", "Applied"]);
    expect(screen.getByTestId("error")).toBeEmptyDOMElement();
  });

  it("loads valid rows but preserves the original storage value when any row is malformed", async () => {
    const original = JSON.stringify([legacyRecord, { id: "broken" }]);
    localStorage.setItem(STORAGE_KEY, original);
    renderProvider();

    await waitFor(() => expect(screen.getByTestId("statuses")).toHaveTextContent("Not Applied"));
    expect(localStorage.getItem(STORAGE_KEY)).toBe(original);
    expect(screen.getByTestId("error")).toHaveTextContent(
      "Some malformed saved internships were not loaded. Your original browser data has been left unchanged.",
    );
  });

  it("toggles a status in both directions and persists every change", async () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify([legacyRecord]));
    renderProvider();
    const toggle = screen.getByRole("button", { name: "Toggle legacy status" });

    await waitFor(() => expect(screen.getByTestId("statuses")).toHaveTextContent("Not Applied"));
    fireEvent.click(toggle);
    expect(screen.getByTestId("statuses")).toHaveTextContent("Applied");
    expect(storedRecords()[0]?.status).toBe("Applied");

    fireEvent.click(toggle);
    expect(screen.getByTestId("statuses")).toHaveTextContent("Not Applied");
    expect(storedRecords()[0]?.status).toBe("Not Applied");
  });
});