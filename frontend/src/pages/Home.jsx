import { useState, useRef, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

function ScoreGauge({ label, score, subtitle }) {
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, score ?? 0));
  const offset = circumference - (clamped / 100) * circumference;

  const color =
    clamped >= 75 ? "#10b981" : clamped >= 50 ? "#f59e0b" : "#f43f5e";

  return (
    <div className="score-box animate-cyber">
      <div
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "0.78rem",
          letterSpacing: "0.1em",
          color: "var(--text-secondary)",
          fontWeight: 600,
        }}
      >
        {label}
      </div>

      <div className="gauge-wrap">
        <div className="gauge-orbit" />
        <svg className="gauge-svg" viewBox="0 0 124 124">
          <circle className="gauge-bg" cx="62" cy="62" r={radius} />
          <circle
            className="gauge-progress"
            cx="62"
            cy="62"
            r={radius}
            stroke={color}
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            style={{ filter: `drop-shadow(0 0 8px ${color})` }}
          />
        </svg>
        <div
          className="gauge-center"
          style={{ color, textShadow: `0 0 18px ${color}66` }}
        >
          {clamped}%
        </div>
      </div>

      <div
        style={{
          fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "0.8rem",
          color: "var(--text-secondary)",
        }}
      >
        {subtitle}
      </div>
    </div>
  );
}

function Home() {
  const [theme, setTheme] = useState(
    () => localStorage.getItem("careerprep-theme") || "cyber"
  );

  const [resume, setResume] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [department, setDepartment] = useState("");
  const [role, setRole] = useState("");
  const [jobDescription, setJobDescription] = useState("");
  const [showExtractedText, setShowExtractedText] = useState(false);

  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);

  const fileInputRef = useRef(null);
  const resultsRef = useRef(null);
  const roleRef = useRef(null);
  const analyzeRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("careerprep-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (department && roleRef.current) {
      roleRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [department]);

  useEffect(() => {
    if (role && analyzeRef.current) {
      analyzeRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, [role]);

  useEffect(() => {
    if (analysis && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [analysis]);

  const handleCardMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty("--mouse-x", `${x}px`);
    e.currentTarget.style.setProperty("--mouse-y", `${y}px`);
  };

  const departmentOptions = {
    cse: "Computer Science Engineering",
    mechanical: "Mechanical Engineering",
    civil: "Civil Engineering",
    electrical: "Electrical Engineering",
    extc: "Electronics & Telecommunication Engineering",
    production: "Production Engineering",
    chemical: "Chemical Engineering",
    biomedical: "Biomedical Engineering",
  };

  const roleOptions = {
    cse: {
      softwareEngineer: "Software Engineer",
      cloudEngineer: "Cloud Engineer",
      dataAnalyst: "Data Analyst",
      mlEngineer: "Machine Learning Engineer",
    },
    mechanical: {
      designEngineer: "Design Engineer",
      productionEngineer: "Production Engineer",
      qualityEngineer: "Quality Engineer",
    },
    civil: {
      siteEngineer: "Site Engineer",
      structuralEngineer: "Structural Engineer",
      planningEngineer: "Planning Engineer",
    },
    electrical: {
      powerSystemsEngineer: "Power Systems Engineer",
      automationEngineer: "Automation Engineer",
      electricalDesignEngineer: "Electrical Design Engineer",
    },
    extc: {
      embeddedEngineer: "Embedded Engineer",
      vlsiEngineer: "VLSI Engineer",
      telecomEngineer: "Telecommunication Engineer",
    },
    production: {
      manufacturingEngineer: "Manufacturing Engineer",
      operationsEngineer: "Operations Engineer",
    },
    chemical: {
      processEngineer: "Process Engineer",
      plantEngineer: "Plant Engineer",
    },
    biomedical: {
      clinicalEngineer: "Clinical Engineer",
      biomedicalDesignEngineer: "Biomedical Design Engineer",
    },
  };

  const handleFileSelect = (file) => {
    if (!file) return;
    if (file.type !== "application/pdf") {
      alert("Please upload a valid PDF file.");
      return;
    }
    setResume(file);
    setAnalysis(null);
    setShowExtractedText(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!resume) {
      alert("Please select a resume first.");
      return;
    }
    if (!department) {
      alert("Please select a department.");
      return;
    }
    if (!role) {
      alert("Please select a role.");
      return;
    }

    try {
      setLoading(true);

      const formData = new FormData();
      formData.append("resume", resume);
      formData.append("department", department);
      formData.append("role", role);
      formData.append("jobDescription", jobDescription);

      const response = await axios.post(
        "http://localhost:5000/upload-resume",
        formData
      );

      setAnalysis(response.data);
    } catch (error) {
      console.error(error);
      alert("Failed to analyze resume. Make sure your backend server is running.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* 3D Perspective Grid & Floating Plasma Stage */}
      <div className="cyber-stage">
        <div className="cyber-grid-floor" />
        <div className="orb-1" />
        <div className="orb-2" />
      </div>

      <Navbar theme={theme} setTheme={setTheme} />

      <div className="container">
        <section className="hero-section animate-cyber">
          <div className="hero-badge">
            <span>◈</span> NEXT-GEN RESUME & INTERVIEW INTELLIGENCE
          </div>

          <h1>AI CareerPrep</h1>

          <p>
            Neural ATS parsing, real-time job description alignment, and
            precision bullet engineering built for high-impact placements.
          </p>

          {/* Telemetry Workflow Strip */}
          <div className="steps-strip animate-cyber delay-1">
            <div className="step-pill-card">
              <div className="step-num">01</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>Scan Resume</div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                  Deep PDF & section parser
                </div>
              </div>
            </div>

            <div className="step-pill-card">
              <div className="step-num">02</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>Target Vector</div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                  8 branches & JD keyword matrix
                </div>
              </div>
            </div>

            <div className="step-pill-card">
              <div className="step-num">03</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.9rem" }}>AI Calibration</div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-secondary)" }}>
                  Bullet rewrites & action plan
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Input HUD Card */}
        <div
          className="resume-card animate-cyber delay-2"
          onMouseMove={handleCardMouseMove}
        >
          <div className="card-kicker">// MODULE 01 — INPUT STREAM</div>
          <h2>Resume Diagnostics</h2>

          {/* Laser-Scanner Drag & Drop PDF Upload */}
          <div className="form-group">
            <label className="form-label">01 // Upload Resume (PDF)</label>

            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf"
              style={{ display: "none" }}
              onChange={(e) => handleFileSelect(e.target.files[0])}
            />

            <div
              className={`upload-zone ${dragActive ? "drag-active" : ""} ${
                resume ? "has-file" : ""
              }`}
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragActive(true);
              }}
              onDragLeave={() => setDragActive(false)}
              onDrop={handleDrop}
            >
              <div className="upload-icon-ring">{resume ? "📄" : "📡"}</div>
              {resume ? (
                <>
                  <div style={{ fontWeight: 700, color: "#6ee7b7", marginBottom: "0.25rem" }}>
                    {resume.name}
                  </div>
                  <div
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: "0.8rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    {(resume.size / 1024).toFixed(1)} KB • READY FOR SCAN (CLICK TO REPLACE)
                  </div>
                </>
              ) : (
                <>
                  <div style={{ fontWeight: 600, marginBottom: "0.3rem" }}>
                    Drop PDF payload here or click to initialize upload
                  </div>
                  <div
                    style={{
                      fontFamily: "'IBM Plex Mono', monospace",
                      fontSize: "0.78rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    FORMAT: PDF • AUTO-PARSING ENABLED
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Department Selector */}
          <div className="form-group">
            <label className="form-label">02 // Engineering Department</label>

            <select
              className="form-select"
              value={department}
              onChange={(e) => {
                setDepartment(e.target.value);
                setRole("");
              }}
            >
              <option value="">Select Department</option>
              {Object.entries(departmentOptions).map(([key, value]) => (
                <option key={key} value={key}>
                  {value}
                </option>
              ))}
            </select>
          </div>

          {/* Role Selector */}
          {department && (
            <div ref={roleRef} className="form-group animate-cyber">
              <label className="form-label">03 // Target Role</label>

              <select
                className="form-select"
                value={role}
                onChange={(e) => setRole(e.target.value)}
              >
                <option value="">Select Role</option>
                {Object.entries(roleOptions[department]).map(([key, value]) => (
                  <option key={key} value={key}>
                    {value}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Optional Job Description */}
          {department && role && (
            <div className="form-group animate-cyber">
              <label className="form-label">
                04 // Job Description{" "}
                <span
                  style={{
                    color: "var(--text-muted)",
                    fontWeight: 400,
                    textTransform: "none",
                  }}
                >
                  (Optional — activates JD Alignment Matrix)
                </span>
              </label>

              <textarea
                className="form-textarea"
                value={jobDescription}
                onChange={(e) => setJobDescription(e.target.value)}
                placeholder="Paste target job description here to compute exact keyword match..."
                rows={5}
              />
            </div>
          )}

          <button
            ref={analyzeRef}
            className="btn-primary"
            onClick={handleAnalyze}
            disabled={loading}
          >
            {loading ? (
              <>
                <span className="spinner" /> Running Neural Scan...
              </>
            ) : (
              "Initialize AI Scan →"
            )}
          </button>
        </div>

        {/* Results HUD Card */}
        {analysis && (
          <div
            ref={resultsRef}
            className="resume-card animate-cyber"
            onMouseMove={handleCardMouseMove}
          >
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "1rem",
                marginBottom: "1.75rem",
                paddingBottom: "1.25rem",
                borderBottom: "1px solid var(--border)",
              }}
            >
              <div>
                <div className="card-kicker">// MODULE 02 — DIAGNOSTIC TELEMETRY</div>
                <h2 style={{ marginBottom: "0.35rem" }}>Analysis Results</h2>
                <div
                  style={{
                    fontFamily: "'IBM Plex Mono', monospace",
                    fontSize: "0.82rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  📄 {analysis.originalName} •{" "}
                  {departmentOptions[analysis.department]} •{" "}
                  <span style={{ color: "var(--accent)", fontWeight: 600 }}>
                    {roleOptions[analysis.department]?.[analysis.role]}
                  </span>
                </div>
              </div>
            </div>

            {/* Double-Ring Cyber Gauges */}
            <div className="score-grid">
              <ScoreGauge
                label="ATS COMPATIBILITY"
                score={analysis.atsScore ?? 0}
                subtitle={`SKILLS: ${analysis.skillScore ?? 0}% • STRUCTURE: ${
                  analysis.structureScore ?? 0
                }%`}
              />

              {analysis.jdMatch && (
                <ScoreGauge
                  label="JD ALIGNMENT"
                  score={analysis.jdMatch.jdScore}
                  subtitle={`${analysis.jdMatch.matchedKeywords.length} JD KEYWORDS MATCHED`}
                />
              )}
            </div>

            {/* ATS Structure Pills */}
            {analysis.structureChecks && (
              <div className="pill-wrap animate-cyber delay-1" style={{ marginBottom: "2rem" }}>
                {analysis.structureChecks.map((item) => (
                  <span
                    key={item.label}
                    className={`skill-pill ${item.passed ? "matched" : "missing"}`}
                  >
                    {item.passed ? "✓" : "✕"} {item.label}
                  </span>
                ))}
              </div>
            )}

            {/* Matched & Missing Skills */}
            <div className="coach-grid animate-cyber delay-2" style={{ marginBottom: "2rem" }}>
              <div className="coach-panel">
                <h3 style={{ color: "#6ee7b7" }}>
                  ✅ Matched Skills ({analysis.matchedSkills?.length || 0})
                </h3>
                {analysis.matchedSkills?.length ? (
                  <div className="pill-wrap">
                    {analysis.matchedSkills.map((skill) => (
                      <span key={skill} className="skill-pill matched">
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: "var(--text-secondary)", margin: 0 }}>
                    No role keywords matched yet.
                  </p>
                )}
              </div>

              <div className="coach-panel">
                <h3 style={{ color: "#fda4af" }}>
                  ❌ Missing Skills ({analysis.missingSkills?.length || 0})
                </h3>
                {analysis.missingSkills?.length ? (
                  <div className="pill-wrap">
                    {analysis.missingSkills.map((skill) => (
                      <span key={skill} className="skill-pill missing">
                        {skill}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p style={{ color: "#6ee7b7", margin: 0 }}>
                    All target role skills matched!
                  </p>
                )}
              </div>
            </div>

            {/* AI Career Coach */}
            <div className="coach-container animate-cyber delay-3">
              <div className="card-kicker">// MODULE 03 — NEURAL CAREER COACH</div>
              <h3 style={{ fontSize: "1.35rem", marginBottom: "1.25rem" }}>
                🤖 AI Career Coach
              </h3>

              {analysis.coachFeedback ? (
                <div style={{ display: "grid", gap: "1.25rem" }}>
                  <div className="coach-panel" style={{ lineHeight: "1.65" }}>
                    <strong>📋 Coach Verdict:</strong>{" "}
                    <span style={{ color: "var(--text-primary)" }}>
                      {analysis.coachFeedback.summary}
                    </span>
                  </div>

                  <div className="coach-grid">
                    <div
                      className="coach-panel"
                      style={{ borderColor: "var(--success-border)" }}
                    >
                      <h4 style={{ color: "#6ee7b7" }}>💪 Strengths</h4>
                      <ul className="coach-list">
                        {analysis.coachFeedback.strengths?.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div
                      className="coach-panel"
                      style={{ borderColor: "var(--warning-border)" }}
                    >
                      <h4 style={{ color: "#fcd34d" }}>⚠️ Areas to Improve</h4>
                      <ul className="coach-list">
                        {analysis.coachFeedback.improvements?.map((item, idx) => (
                          <li key={idx}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {analysis.coachFeedback.jdAnalysis && (
                    <div
                      className="coach-panel"
                      style={{ borderColor: "var(--border-bright)", lineHeight: "1.65" }}
                    >
                      <h4 style={{ color: "var(--accent)" }}>🎯 Job Description Fit</h4>
                      <p style={{ margin: "0 0 0.75rem" }}>
                        {analysis.coachFeedback.jdAnalysis.fitSummary}
                      </p>
                      {analysis.coachFeedback.jdAnalysis.criticalGaps?.length > 0 && (
                        <div style={{ fontSize: "0.92rem", color: "var(--text-secondary)" }}>
                          <strong>Priority JD Gaps:</strong>{" "}
                          {analysis.coachFeedback.jdAnalysis.criticalGaps.join(" • ")}
                        </div>
                      )}
                    </div>
                  )}

                  {analysis.coachFeedback.bulletRewrites?.length > 0 && (
                    <div className="coach-panel">
                      <h4>✍️ Resume Bullet Upgrades</h4>
                      <div style={{ display: "grid", gap: "0.85rem" }}>
                        {analysis.coachFeedback.bulletRewrites.map((rw, idx) => (
                          <div
                            key={idx}
                            style={{
                              padding: "1rem",
                              borderRadius: "12px",
                              background: "rgba(255, 255, 255, 0.025)",
                              border: "1px solid var(--border)",
                              lineHeight: "1.6",
                              fontSize: "0.94rem",
                            }}
                          >
                            <div style={{ color: "#fda4af", marginBottom: "0.4rem" }}>
                              <strong>Before:</strong> {rw.original}
                            </div>
                            <div style={{ color: "#6ee7b7" }}>
                              <strong>After:</strong> {rw.improved}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {analysis.coachFeedback.actionPlan?.length > 0 && (
                    <div className="coach-panel">
                      <h4>🚀 Recommended Action Plan</h4>
                      <ol className="coach-list">
                        {analysis.coachFeedback.actionPlan.map((step, idx) => (
                          <li key={idx}>{step}</li>
                        ))}
                      </ol>
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ whiteSpace: "pre-wrap", lineHeight: "1.8" }}>
                  {analysis.aiFeedback}
                </div>
              )}
            </div>

            {/* Collapsible Extracted Text */}
            <div>
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setShowExtractedText((prev) => !prev)}
              >
                {showExtractedText
                  ? "HIDE RAW PAYLOAD ▲"
                  : "VIEW EXTRACTED RESUME TEXT ▼"}
              </button>

              {showExtractedText && (
                <div className="extracted-text-box">
                  {analysis.extractedText || "No text found."}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Home;