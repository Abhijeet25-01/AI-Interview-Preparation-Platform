# AI Interview Preparation Platform

**AI Interview Preparation Platform** is a full-stack resume analyzer and ATS feedback tool built with **React**, **Node.js**, **Express**, and **Google Gemini (`gemini-2.5-flash`)**.

It parses uploaded PDF resumes in real time, compares them against an optional target job description, and returns structured ATS scores, key strengths, and actionable improvement suggestions to help candidates prepare for technical interviews.

## Features

- **PDF Resume Parsing (`multer`, `pdf-parse`):** Handles multipart PDF file uploads via temporary server storage (`backend/uploads`, git-ignored) and extracts clean text from unstructured resume layouts.
- **Structured ATS Evaluation (`backend/services/atsService.js`):** Sends extracted resume text and optional `jobDescription` input to `gemini-2.5-flash` to generate consistent ATS scoring, strengths, and targeted improvement recommendations.
- **Job Description Matching:** Accepts an optional `jobDescription` field alongside the resume upload so feedback can be tailored directly to a specific role's keywords and requirements.
- **Modern React Interface (`Home.jsx`, `Navbar.jsx`):** Provides a responsive upload workflow and structured results view built with React and custom CSS styling.

## Getting Started Locally

```bash
# 1. Clone the repository
git clone [https://github.com/Abhijeet25-01/AI-Interview-Preparation-Platform.git](https://github.com/Abhijeet25-01/AI-Interview-Preparation-Platform.git)
cd AI-Interview-Preparation-Platform

# 2. Backend setup
cd backend
npm install
Create a .env file inside backend/:

Code snippet
GEMINI_API_KEY=your_api_key_here
PORT=5000
Start the backend and frontend:

Bash
# Start backend server
npm start

# In a separate terminal, start frontend
cd ../frontend
npm install
npm run dev
