# AI Interview Preparation Platform

A full-stack web app that parses uploaded PDF resumes and returns ATS scores, strengths, and improvement tips using Gemini.

## Tech Stack
- **Frontend:** React
- **Backend:** Node.js, Express, `multer`, `pdf-parse`
- **AI:** Google Gemini (`gemini-2.5-flash`)

## How It Works
1. Upload a PDF resume (and optionally paste a job description).
2. The backend parses the PDF text and sends it to `gemini-2.5-flash`.
3. The app displays the ATS score, strengths, and suggestions.
