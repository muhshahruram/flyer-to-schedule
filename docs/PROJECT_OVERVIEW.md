# Project Overview

## Flyer-to-Schedule

**Category:** Student productivity · Internship search workflow  
**Format:** Browser-based web application  
**Live product:** https://flyer-to-deadline-calendar.lovable.app/

### User problem
Students often receive internship announcements as images spread across social media, group chats, and saved screenshots. Re-entering the same details manually is time-consuming, and deadlines are easy to overlook.

### Product approach
Flyer-to-Schedule converts an internship flyer into a structured, editable record and places saved opportunities in a deadline-first list.

### Main workflow
1. Upload a flyer image or choose a fictional sample.
2. Run English OCR locally in the browser.
3. Review and edit the extracted company, role, application link, and deadline.
4. Save the record to the current browser.
5. Sort opportunities by earliest deadline, track application status, open valid links, or delete records.

### Product decisions
- OCR output is treated as a draft, not ground truth; users review it before saving.
- Missing and ambiguous values are left blank or shown as “Not mentioned”.
- The app clearly labels fictional samples and uses reserved `.example` domains.
- Local-first storage avoids requiring an account for the prototype.
- Status changes and deletion are available in the saved list.

### Technical implementation
React, TypeScript, TanStack Start/Router, Tailwind CSS, Tesseract.js, browser localStorage, and Vitest.

### Known limitations
- OCR currently targets English-language text and depends on image clarity and layout.
- The prototype stores records in one browser on one device; it does not sync across devices.
- Fictional sample flyers demonstrate the workflow and are not live vacancies.

### Privacy note
Custom flyer image recognition runs in the browser. The OCR engine and English language data are fetched from public CDNs when needed. Saved internship details remain in browser localStorage.
