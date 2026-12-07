import type { Details } from "@/lib/internships";

const MONTH =
  "(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|jun(?:e)?|jul(?:y)?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)";
const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};
const DEADLINE_CUE =
  /(?:apply\s+(?:by|before)|deadline|applications?\s+(?:close|closes|closing)|closing\s+date|submit\s+(?:by|before))/i;
const GENERIC_COMPANY =
  /(?:internship|program(?:me)?|careers?|applications?|opportunit(?:y|ies)|apply|hiring|recruitment)/i;
const ROLE_WORDS =
  /(?:design|engineering|marketing|software|developer|development|data|analytics|product|research|finance|accounting|operations|communications|content|business|sales|legal|policy|architecture|cybersecurity|security|support|consulting|human\s+resources)/i;
const STANDALONE_ROLE =
  /^(?:(?:(?:product|graphic|visual|industrial|ux|ui|ux\/ui)\s+)?design|(?:software|front[ -]?end|back[ -]?end|full[ -]?stack|mobile|web)\s+(?:engineering|developer|development)|marketing|data\s+(?:analytics|science|engineering)|product\s+management|business\s+development|content\s+(?:writing|marketing)|human\s+resources|finance|accounting|operations|research|legal|policy|sales|customer\s+support)$/i;
const ROLE_LABEL = /^(?:internship\s+)?(?:position|role|title)\s*[:\-–]\s*(.+)$/i;
const COMPANY_LABEL = /^(?:company|employer|organization|organisation)\s*[:\-–]\s*(.+)$/i;

function linesOf(text: string) {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function titleCase(value: string) {
  return value
    .toLowerCase()
    .replace(
      /(^|[\s/&-])([a-z])/g,
      (_, prefix: string, letter: string) => `${prefix}${letter.toUpperCase()}`,
    );
}

function cleanValue(value: string) {
  const cleaned = value.replace(/^[\s•·*|:–-]+|[\s.,;:|•·*-]+$/g, "").trim();
  return cleaned === cleaned.toUpperCase() && /[A-Z]/.test(cleaned) ? titleCase(cleaned) : cleaned;
}

function looksLikeUrl(value: string) {
  return /(?:https?:\/\/|www\.|\b[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/|\b))/i.test(value);
}

function extractCompany(lines: string[]) {
  for (const line of lines) {
    const match = COMPANY_LABEL.exec(line);
    if (match?.[1]) {
      const company = cleanValue(match[1]);
      if (company && !GENERIC_COMPANY.test(company)) return company;
    }
  }

  for (const line of lines.slice(0, 10)) {
    const candidate = cleanValue(line);
    if (!candidate || candidate.length > 60 || candidate.split(/\s+/).length > 7) continue;
    if (
      GENERIC_COMPANY.test(candidate) ||
      ROLE_WORDS.test(candidate) ||
      DEADLINE_CUE.test(candidate)
    )
      continue;
    if (
      looksLikeUrl(candidate) ||
      /^(?:demo\s+data|fictional|join\b|apply\b|we\s|our\s|for\s)/i.test(candidate)
    )
      continue;
    if (/\d{1,2}\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i.test(candidate)) continue;
    return candidate;
  }
  return "";
}

function asInternshipRole(value: string, text: string) {
  const role = cleanValue(value);
  if (!role || role.length > 80 || role.split(/\s+/).length > 10) return "";
  if (/\bintern(?:ship)?\b/i.test(role)) return role.replace(/\binternship\b/i, "Intern");
  return /\bintern(?:ship)?\b/i.test(text) ? `${role} Intern` : role;
}

function extractPosition(lines: string[], text: string) {
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    const match = ROLE_LABEL.exec(line);
    if (match?.[1]) return asInternshipRole(match[1], text);
  }

  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    if (
      /\bintern(?:ship)?\b/i.test(line) &&
      ROLE_WORDS.test(line) &&
      !GENERIC_COMPANY.test(line.replace(/\bintern(?:ship)?\b/gi, ""))
    ) {
      return asInternshipRole(line, text);
    }
    if (
      /\bintern\b/i.test(line) &&
      ROLE_WORDS.test(line) &&
      !/(?:apply|deadline|program|careers?|applications?|join)/i.test(line)
    ) {
      return asInternshipRole(line, text);
    }
  }

  if (!/\bintern(?:ship)?\b/i.test(text)) return "";
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    if (!STANDALONE_ROLE.test(line) || GENERIC_COMPANY.test(line) || DEADLINE_CUE.test(line))
      continue;
    if (/[.!?]/.test(line) || line.split(/\s+/).length > 6 || looksLikeUrl(line)) continue;
    const next = lines[index + 1] ?? "";
    return asInternshipRole(/^(?:intern|internship)$/i.test(next) ? `${line} ${next}` : line, text);
  }
  return "";
}

function placeholderHost(hostname: string) {
  const host = hostname.toLowerCase().replace(/^www\./, "");
  return /^(?:example|company|yourcompany|your-company|domain|website|link)\.[a-z]{2,}$/i.test(
    host,
  );
}

function validHttpUrl(value: string) {
  try {
    const url = new URL(value);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password) return "";
    if (!url.hostname.includes(".") || placeholderHost(url.hostname)) return "";
    return url.toString().replace(/\/$/, url.pathname === "/" ? "/" : "");
  } catch {
    return "";
  }
}

function extractLink(text: string) {
  const candidates =
    text.match(
      /(?:https?:\/\/[^\s<>"']+|www\.[^\s<>"']+|\b(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}(?:\/[^\s<>"']*)?)/gi,
    ) ?? [];
  for (const match of candidates) {
    const candidate = match.replace(/[.,;:!?)\]}]+$/g, "");
    const explicitScheme = /^https?:\/\//i.test(candidate);
    const url = validHttpUrl(explicitScheme ? candidate : `https://${candidate}`);
    if (url) return url;
  }
  return "";
}

function validDate(year: number, month: number, day: number) {
  if (year < 1000 || year > 9999 || month < 1 || month > 12 || day < 1) return "";
  const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const days = [31, leap ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (day > (days[month - 1] ?? 0)) return "";
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function datesIn(value: string) {
  const dates = new Set<string>();
  let match: RegExpExecArray | null;

  const dayFirst = new RegExp(
    `\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${MONTH})\\s*,?\\s+(\\d{4})\\b`,
    "gi",
  );
  while ((match = dayFirst.exec(value)) !== null) {
    const date = validDate(
      Number(match[3]),
      MONTHS[(match[2] ?? "").slice(0, 3).toLowerCase()] ?? 0,
      Number(match[1]),
    );
    if (date) dates.add(date);
  }

  const monthFirst = new RegExp(
    `\\b(${MONTH})\\s+(\\d{1,2})(?:st|nd|rd|th)?\\s*,?\\s*(\\d{4})\\b`,
    "gi",
  );
  while ((match = monthFirst.exec(value)) !== null) {
    const date = validDate(
      Number(match[3]),
      MONTHS[(match[1] ?? "").slice(0, 3).toLowerCase()] ?? 0,
      Number(match[2]),
    );
    if (date) dates.add(date);
  }

  const iso = /\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g;
  while ((match = iso.exec(value)) !== null) {
    const date = validDate(Number(match[1]), Number(match[2]), Number(match[3]));
    if (date) dates.add(date);
  }

  const numeric = /\b(\d{1,2})([/.-])(\d{1,2})\2(\d{4})\b/g;
  while ((match = numeric.exec(value)) !== null) {
    const first = Number(match[1]);
    const second = Number(match[3]);
    if (first <= 12 && second <= 12) continue;
    const date =
      first > 12
        ? validDate(Number(match[4]), second, first)
        : validDate(Number(match[4]), first, second);
    if (date) dates.add(date);
  }
  return dates;
}

function extractDeadline(lines: string[]) {
  const dates = new Set<string>();
  for (let index = 0; index < lines.length; index += 1) {
    const line = lines[index] ?? "";
    if (!DEADLINE_CUE.test(line)) continue;
    const next = lines[index + 1] ?? "";
    for (const date of datesIn(`${line} ${next}`)) dates.add(date);
  }
  return dates.size === 1 ? (Array.from(dates)[0] ?? "") : "";
}

/** Extracts only details supported by the recognized flyer text. */
export function parseFlyerDetails(text: string): Details {
  const lines = linesOf(text);
  return {
    company: extractCompany(lines),
    position: extractPosition(lines, text),
    link: extractLink(text),
    deadline: extractDeadline(lines),
  };
}