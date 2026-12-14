require("dotenv").config();

const express = require("express");
const multer = require("multer");
const cors = require("cors");
const path = require("path");
const fs = require("fs");
const pdfParse = require("pdf-parse");

const { GoogleGenerativeAI } = require("@google/generative-ai");

const calculateATS = require("./services/atsService");

const cse = require("./data/departments/cse");
const mechanical = require("./data/departments/mechanical");
const civil = require("./data/departments/civil");
const electrical = require("./data/departments/electrical");
const extc = require("./data/departments/extc");
const production = require("./data/departments/production");
const chemical = require("./data/departments/chemical");
const biomedical = require("./data/departments/biomedical");

const departments = {
  cse,
  mechanical,
  civil,
  electrical,
  extc,
  production,
  chemical,
  biomedical,
};

// Gemini Setup
const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY
);

const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
});

const app = express();
const PORT = 5000;

app.use(cors());

// Configure storage
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    const uniqueName = Date.now() + path.extname(file.originalname);
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });

// Test Route
app.get("/", (req, res) => {
  res.json({
    message: "Backend is running",
  });
});

// Upload + ATS + Gemini Analysis
app.post("/upload-resume", upload.single("resume"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        message: "No file uploaded",
      });
    }

   const { department, role, jobDescription } = req.body;

    if (!department || !role) {
      return res.status(400).json({
        message: "Department and role are required",
      });
    }

    const selectedDepartment = departments[department];

    if (!selectedDepartment) {
      return res.status(400).json({
        message: "Invalid department",
      });
    }

    const roleSkills = selectedDepartment.roles[role];

    if (!roleSkills) {
      return res.status(400).json({
        message: "Invalid role",
      });
    }

   const filePath = req.file.path;
    const pdfBuffer = fs.readFileSync(filePath);
    const pdfData = await pdfParse(pdfBuffer);

    // Delete temporary uploaded file after extracting text
    fs.unlink(filePath, (err) => {
      if (err) console.error("Failed to remove temp upload:", err);
    });

    // ATS + JD Analysis
    const atsResult = calculateATS(
      pdfData.text,
      roleSkills,
      jobDescription
    );

    // Check if the user pasted a Job Description
    const hasJD = Boolean(jobDescription && jobDescription.trim());

    // Gemini Structured JSON Prompt
    const prompt = `
You are an expert technical recruiter and career coach for engineering graduates.

Analyze this resume for the role of "${role}" in the "${department}" department.

Resume Text:
${pdfData.text}

Job Description:
${hasJD ? jobDescription : "No job description provided."}

Return ONLY a valid JSON object matching this exact schema:
{
  "summary": "2-sentence executive summary of the candidate's fit for this role.",
  "strengths": ["3 to 4 concise, specific strengths found in the resume"],
  "improvements": ["3 to 4 concise, specific weaknesses or gaps to fix"],
  "jdAnalysis": ${
    hasJD
      ? `{
          "fitSummary": "2-sentence explanation of how well the resume aligns with the job description.",
          "matchedHighlights": ["Key JD requirements already covered"],
          "criticalGaps": ["Important JD requirements missing from the resume"]
        }`
      : "null"
  },
  "bulletRewrites": [
    {
      "original": "A weak or generic line/project description from their resume (or 'Missing measurable impact in projects' if none)",
      "improved": "A stronger, ATS-friendly, action-verb + quantified impact rewrite tailored to ${role}"
    }
  ],
  "actionPlan": [
    "Step 1: Immediate resume fix",
    "Step 2: Project or skill addition",
    "Step 3: Interview readiness action"
  ]
}
`;

    const geminiResult = await model.generateContent({
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json",
      },
    });

    const rawText = geminiResult.response.text();
    let structuredFeedback = null;

    try {
      structuredFeedback = JSON.parse(rawText);
    } catch (parseErr) {
      console.error("Failed to parse structured AI feedback:", parseErr);
    }

    res.json({
      message: "Resume analyzed successfully",

      originalName: req.file.originalname,
      fileName: req.file.filename,
      size: req.file.size,

      extractedText: pdfData.text,

      department,
      role,

      atsScore: atsResult.atsScore,
      skillScore: atsResult.skillScore,
      structureScore: atsResult.structureScore,
      structureChecks: atsResult.structureChecks,
      matchedSkills: atsResult.matchedSkills,
      missingSkills: atsResult.missingSkills,
      jdMatch: atsResult.jdMatch,

      coachFeedback: structuredFeedback,
      aiFeedback: rawText,
    });   

  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to process resume",
      error: error.message,
    });
  }
});

app.listen(PORT, () => {
  console.log(
    `Server running on http://localhost:${PORT}`
  );
});