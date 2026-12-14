const SKILL_SYNONYMS = {
  javascript: ["javascript", "js", "es6"],
  typescript: ["typescript", "ts"],
  "node.js": ["node.js", "nodejs", "node"],
  react: ["react", "reactjs", "react.js"],
  express: ["express", "expressjs", "express.js"],
  mongodb: ["mongodb", "mongo"],
  sql: ["sql", "mysql", "postgresql", "postgres", "sqlite"],
  "machine learning": ["machine learning", "ml"],
  "deep learning": ["deep learning", "dl"],
  "generative ai": ["generative ai", "genai", "gen ai"],
  llm: ["llm", "llms", "large language model", "large language models"],
  "ci/cd": ["ci/cd", "cicd", "github actions", "gitlab ci"],
  "google cloud": ["google cloud", "gcp"],
  "rest api": ["rest api", "restful api", "rest apis", "restful"],
};

const STOP_WORDS = new Set([
  "and", "or", "the", "a", "an", "to", "for", "of", "in", "on", "with", "at",
  "by", "from", "as", "is", "are", "was", "were", "be", "been", "being",
  "have", "has", "had", "do", "does", "did", "will", "would", "should", "could",
  "can", "may", "might", "must", "that", "this", "these", "those", "it", "its",
  "we", "you", "your", "our", "their", "they", "who", "which", "what", "when",
  "where", "how", "all", "any", "both", "each", "more", "most", "other", "some",
  "such", "no", "nor", "not", "only", "own", "same", "so", "than", "too", "very",
  "work", "working", "team", "experience", "years", "year", "skills", "skill",
  "strong", "good", "knowledge", "ability", "role", "job", "description", "using",
  "required", "preferred", "requirements", "responsibilities", "looking", "candidate"
]);

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function hasTerm(text, term) {
  const lowerTerm = term.toLowerCase().trim();
  const variants = SKILL_SYNONYMS[lowerTerm] || [lowerTerm];

  return variants.some((variant) => {
    const pattern = new RegExp(`(?:^|[^a-z0-9+#.])${escapeRegex(variant)}(?=$|[^a-z0-9+#.])`, "i");
    return pattern.test(text);
  });
}

function evaluateResumeStructure(text) {
  const checks = [
    { label: "Contact Info (Email/Phone)", passed: /@|\b\d{10}\b/.test(text) },
    { label: "Education Section", passed: /\b(education|b\.?tech|b\.?e\.?|bachelor|university|college)\b/i.test(text) },
    { label: "Projects Section", passed: /\b(projects?|capstone)\b/i.test(text) },
    { label: "Experience / Internships", passed: /\b(experience|internship|intern|employment)\b/i.test(text) },
    { label: "Quantified Metrics", passed: /\b\d+%|\b\d+\+|\b\d+x\b/i.test(text) },
  ];

  const passedCount = checks.filter((c) => c.passed).length;
  const structureScore = Math.round((passedCount / checks.length) * 100);

  return { structureScore, checks };
}

function calculateJDMatch(resumeText, jobDescription) {
  if (!jobDescription || !jobDescription.trim()) {
    return null;
  }

  const tokens = jobDescription
    .toLowerCase()
    .replace(/[^a-z0-9+#.\s-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 2 && !STOP_WORDS.has(word));

  const uniqueKeywords = [...new Set(tokens)];
  if (uniqueKeywords.length === 0) return null;

  const matchedKeywords = [];
  const missingKeywords = [];

  uniqueKeywords.forEach((kw) => {
    if (hasTerm(resumeText, kw)) {
      matchedKeywords.push(kw);
    } else {
      missingKeywords.push(kw);
    }
  });

  const jdScore = Math.round((matchedKeywords.length / uniqueKeywords.length) * 100);

  return {
    jdScore,
    matchedKeywords: matchedKeywords.slice(0, 15),
    missingKeywords: missingKeywords.slice(0, 15),
  };
}

function calculateATS(resumeText, roleSkills, jobDescription = "") {
  const matchedSkills = [];
  const missingSkills = [];

  roleSkills.forEach((skill) => {
    if (hasTerm(resumeText, skill)) {
      matchedSkills.push(skill);
    } else {
      missingSkills.push(skill);
    }
  });

  const skillScore = Math.round((matchedSkills.length / roleSkills.length) * 100);
  const { structureScore, checks } = evaluateResumeStructure(resumeText);

  // Weighted ATS Score: 80% Role Skills + 20% Resume Structure & Formatting
  const atsScore = Math.round(skillScore * 0.8 + structureScore * 0.2);

  const jdMatch = calculateJDMatch(resumeText, jobDescription);

  return {
    atsScore,
    skillScore,
    structureScore,
    structureChecks: checks,
    matchedSkills,
    missingSkills,
    jdMatch,
  };
}

module.exports = calculateATS;