# Flyer-to-Schedule

Turn internship flyers into an organized, deadline-first list—without retyping every detail.

**Live demo:** [flyer-to-deadline-calendar.lovable.app](https://flyer-to-deadline-calendar.lovable.app/)

![Flyer-to-Schedule application preview](https://screenshot2.lovable.dev/lovp_0p8cey2w4e8jha2jzrpaw3ymt0/894e29eb3bdb7b537d337a2248911798_1796488653068.png)

## The problem
Internship opportunities are shared as images across social media, group chats, and student communities. Important details—especially application links and closing dates—can get buried among screenshots and messages. Flyer-to-Schedule helps students capture those details and keep upcoming deadlines visible.

## How it works
1. **Upload a flyer** — choose a JPG, PNG, or WEBP image, or try a clearly labelled fictional sample.
2. **Extract details** — run English OCR in the browser to identify the company, internship position, application link, and deadline.
3. **Review and edit** — check every extracted value and correct it before saving. Missing or unclear information is not guessed.
4. **Manage opportunities** — view saved internships ordered by earliest deadline, update application status, open valid application links, or delete records.

## Core features
- **On-device OCR:** Tesseract.js reads custom flyer images in the browser.
- **Editable extraction review:** company name, internship position, application link, and application deadline remain editable.
- **Deadline-first list:** valid dates are sorted earliest to latest; missing or invalid dates appear after dated records.
- **Application tracking:** mark each opportunity as Applied or Not Applied.
- **Record management:** delete saved entries and retain changes in the current browser.
- **Input safeguards:** validate application links and leave uncertain OCR fields blank instead of inventing details.

## Privacy and data handling
- Custom flyer recognition runs in the browser. The OCR flow does not upload the selected flyer image or recognized text to an application backend.
- Tesseract.js downloads its public worker, OCR engine, and English language data from configured public CDNs when needed.
- Saved internship records use browser `localStorage`; they remain in that browser on that device. This prototype has no account or cloud synchronisation.
- Clearing browser storage can remove saved records. Export or back up important information separately.

## Demo data
Northstar, Studio Bloom, and Orbit Labs are fictional examples. Their `.example` application domains are reserved placeholders and are not real job opportunities.

## Technology
React 19 · TypeScript · TanStack Start · TanStack Router · Tailwind CSS 4 · Tesseract.js 7 · Vitest · Testing Library · Vite

## Run locally
This repository uses Bun and includes a lockfile.

```bash
bun install
bun run dev
```

Useful scripts: `bun run test`, `bun run lint`, and `bun run build`.

## Repository structure
```text
src/
  components/   Shared application shell, state provider, and UI primitives
  hooks/        Reusable React hooks
  lib/          OCR, parsing, validation, sorting, and storage rules
  routes/       Upload, review, and saved-internship screens
  test/         Unit and component tests
  assets/       Fictional sample flyer artwork
public/         Static public assets
docs/           Project overview
```

## Scope and limitations
This is a lightweight, browser-based prototype for individual internship tracking. OCR is English-only and accuracy depends on image quality and layout. Always review extracted details before saving. Records are stored locally rather than synced across devices.
