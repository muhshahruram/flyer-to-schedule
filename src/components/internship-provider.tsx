import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import {
  normalizeInternshipRecord,
  STORAGE_KEY,
  type Flyer,
  type Internship,
} from "@/lib/internships";

type Store = {
  records: Internship[];
  selected: Flyer | null;
  select: (flyer: Flyer | null) => void;
  save: (record: Internship) => boolean;
  remove: (id: string) => void;
  toggleStatus: (id: string) => void;
  error: string;
  ready: boolean;
};
const Context = createContext<Store | null>(null);
export function InternshipProvider({ children }: { children: ReactNode }) {
  const [records, setRecords] = useState<Internship[]>([]);
  const [selected, select] = useState<Flyer | null>(null);
  const [error, setError] = useState("");
  const [ready, setReady] = useState(false);
  const persist = useCallback(function persist(next: Internship[]) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setRecords(next);
      setError("");
      return true;
    } catch {
      setError(
        "Your changes could not be saved. Please allow storage in your browser and try again.",
      );
      return false;
    }
  }, []);
  useEffect(() => {
    try {
      const stored: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
      if (!Array.isArray(stored)) {
        setError(
          "Your saved list has an invalid format. Your original browser data has been left unchanged.",
        );
      } else {
        const normalized: Internship[] = [];
        let hasInvalidRows = false;
        for (const row of stored) {
          const record = normalizeInternshipRecord(row);
          if (record) normalized.push(record);
          else hasInvalidRows = true;
        }
        if (hasInvalidRows) {
          setRecords(normalized);
          setError(
            "Some malformed saved internships were not loaded. Your original browser data has been left unchanged.",
          );
        } else {
          persist(normalized);
        }
      }
    } catch {
      setError(
        "Your saved list could not be loaded. Please check that browser storage is available.",
      );
    }
    setReady(true);
  }, [persist]);
  return (
    <Context.Provider
      value={{
        records,
        selected,
        select,
        error,
        ready,
        save: (record) => persist([...records, record]),
        remove: (id) => {
          persist(records.filter((r) => r.id !== id));
        },
        toggleStatus: (id) => {
          persist(
            records.map((record) =>
              record.id === id
                ? {
                    ...record,
                    status: record.status === "Applied" ? "Not Applied" : "Applied",
                  }
                : record,
            ),
          );
        },
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useInternships() {
  const store = useContext(Context);
  if (!store) throw new Error("InternshipProvider is required");
  return store;
}