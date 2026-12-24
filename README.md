<img src="public/logo/apen-resume-light.svg" alt="" width="72" />

# Apen Resume

A free resume builder at [resume.apenapps.com](https://resume.apenapps.com). Fill in the form, pick a template and download a PDF. There is no sign-up, and everything stays in the browser.

## Features

- 11 templates, with a choice of colour, font, text size and paper (A4 or US Letter)
- A preview split into real pages that match the PDF
- PDFs with real text and links, which hiring software can read
- Sections for experience, education, projects, skills, awards, certifications, languages, volunteering, publications, references, interests and anything else
- Import from a PDF or a backup file
- Copy or download as plain text for job forms
- A resume check that points out what is missing
- Undo after deleting, light and dark themes, and a phone layout

## Development

```bash
npm install
npm run dev
npm run lint
npm run build
```

## Where things are

| Path | What it holds |
| --- | --- |
| `src/App.tsx` | The page: saved data, importing and exporting |
| `src/lib/templates.ts` | Templates, colours, fonts, text sizes and paper sizes |
| `src/lib/sections.ts` | Section types and the labels on their fields |
| `src/lib/pdf.ts` | Reading a resume from a PDF |
| `components/editor` | The form |
| `components/resume` | The resume itself, its page breaks and the print copy |

To add a template, add an entry to `templates` in `src/lib/templates.ts`. Keep the ids of existing templates, because they are saved in people's browsers.

Colours, fonts and corners follow [Apen UI](https://ui.apenapps.com). The tokens are in `src/index.css`.
