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

    // ATS Analysis
    const atsResult = calculateATS(
      pdfData.text,
      roleSkills
    );

    // Gemini Feedback
   const prompt = `
You are an expert resume reviewer and career coach.

Analyze this resume for the role of "${role}" in the "${department}" department.

Resume Text:
${pdfData.text}

Job Description:
${jobDescription || "No job description provided."}

If a job description is provided:
1. Compare the resume with the job description.
2. Identify skills that match the job description.
3. Identify important missing skills.
4. Explain how well the candidate fits the job.
5. Recommend improvements to make the resume more relevant.

Provide the response in EXACTLY this format:

💪 Strengths
- Bullet points

⚠ Areas to Improve
- Bullet points

🎯 Job Description Match
- Explain the match between the resume and job description.
- List matched skills.
- List missing skills.

🚀 Recommended Actions
- Numbered recommendations

Keep it concise, professional, and easy to read.
Do NOT write long paragraphs.
Use proper headings.
`;

    const geminiResult = await model.generateContent(
      prompt
    );

    const aiFeedback =
      geminiResult.response.text();

    res.json({
      message: "Resume analyzed successfully",

      originalName: req.file.originalname,
      fileName: req.file.filename,
      size: req.file.size,

      extractedText: pdfData.text,

      department,
      role,

      atsScore: atsResult.atsScore,
      matchedSkills: atsResult.matchedSkills,
      missingSkills: atsResult.missingSkills,

      aiFeedback,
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