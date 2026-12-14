function Navbar({ theme, setTheme }) {
  const themes = [
    { id: "cyber", label: "Cyber Cyan", dot: "#00f0ff" },
    { id: "ultraviolet", label: "Ultraviolet", dot: "#e879f9" },
    { id: "solaris", label: "Solaris", dot: "#fbbf24" },
  ];

  return (
    <nav>
      <div className="brand-wrap">
        <div className="brand-core">AI</div>
        <div>
          <h2>AI CareerPrep</h2>
          <p>NEURAL ATS • INTERVIEW ENGINE v2.5</p>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "12px",
          alignItems: "center",
        }}
      >
        <span className="status-pill">
          <span className="status-dot" />
          SYSTEM ONLINE
        </span>

        <div className="theme-switcher" role="group" aria-label="Theme Switcher">
          {themes.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`theme-btn ${theme === t.id ? "active" : ""}`}
              onClick={() => setTheme(t.id)}
            >
              <span
                className="theme-dot"
                style={{
                  backgroundColor: t.dot,
                  boxShadow: `0 0 8px ${t.dot}`,
                }}
              />
              {t.label}
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
}

export default Navbar;