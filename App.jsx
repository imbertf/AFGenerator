import { useState, useCallback } from "react";
import { generateWord, inject } from "./utils/WordGenerator";
import { SECTIONS_DATA, DEFAULT_VARS } from "./datas/Data";
import "./styles/Styles.css";

export default function App() {
  const [sections, setSections] = useState(SECTIONS_DATA.map((s) => ({ ...s, editedContent: null })));
  const [variables, setVariables] = useState(DEFAULT_VARS);
  const [exporting, setExporting] = useState(false);

  const enabledSections = sections.filter((s) => s.enabled);

  const toggleSection = useCallback((id) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id && !s.required ? { ...s, enabled: !s.enabled } : s))
    );
  }, []);

  const updateContent = useCallback((id, value) => {
    setSections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, editedContent: value } : s))
    );
  }, []);

  const handleExport = async () => {
    setExporting(true);
    try {
      await generateWord(variables, enabledSections);
    } finally {
      setExporting(false);
    }
  };

  // Grouper les sections par groupe
  const groups = sections.reduce((acc, s) => {
    if (!acc[s.group]) acc[s.group] = [];
    acc[s.group].push(s);
    return acc;
  }, {});

  return (
    <>
      <div className="app">
        {/* TOPBAR */}
        <header className="topbar">
          <div className="topbar-logo">W</div>
          <span className="topbar-title">WMS Configurator</span>
          <span className="topbar-subtitle">— Analyse Fonctionnelle</span>
          <div className="topbar-spacer" />
          <button className="btn-export" onClick={handleExport} disabled={exporting || enabledSections.length === 0}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 16l-4-4h3V4h2v8h3l-4 4z" fill="currentColor" stroke="none" />
              <path d="M20 18H4v2h16v-2z" fill="currentColor" stroke="none" />
            </svg>
            {exporting ? "Génération…" : "Exporter en Word"}
          </button>
        </header>

        {/* SIDEBAR */}
        <aside className="sidebar">
          {Object.entries(groups).map(([group, items]) => (
            <div className="sidebar-section" key={group}>
              <div className="sidebar-group">{group}</div>
              {items.map((s) => (
                <div
                  key={s.id}
                  className={`sidebar-item ${s.enabled ? "active" : ""} ${s.required ? "required" : ""}`}
                  onClick={() => !s.required && toggleSection(s.id)}
                >
                  <input
                    type="checkbox"
                    checked={s.enabled}
                    disabled={s.required}
                    onChange={() => toggleSection(s.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <span className="sidebar-item-label">{s.title}</span>
                  {s.required && <span className="badge-required">obligatoire</span>}
                </div>
              ))}
            </div>
          ))}
        </aside>

        {/* MAIN */}
        <main className="main">
          {/* Variables */}
          <div className="card">
            <div className="card-header">
              <div className="card-icon">📋</div>
              <span className="card-title">Informations du projet</span>
            </div>
            <div className="card-body">
              <div className="vars-grid">
                {[
                  { key: "client_name", label: "Nom du client" },
                  { key: "project_name", label: "Nom du projet" },
                  { key: "date", label: "Date" },
                  { key: "version", label: "Version" },
                  { key: "author", label: "Rédigé par" },
                ].map(({ key, label }) => (
                  <div className="field" key={key}>
                    <label>{label}</label>
                    <input
                      value={variables[key]}
                      onChange={(e) => setVariables((v) => ({ ...v, [key]: e.target.value }))}
                      placeholder={`{{${key}}}`}
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sections */}
          <div className="card">
            <div className="card-header">
              <div className="card-icon">📄</div>
              <span className="card-title">
                Sections du document ({enabledSections.length}/{sections.length} activées)
              </span>
            </div>
            <div className="card-body" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
              {enabledSections.length === 0 ? (
                <div className="empty-state">Aucune section activée. Cochez des sections dans la barre latérale.</div>
              ) : (
                enabledSections.map((section) => (
                  <div key={section.id} className="section-card">
                    <div className="section-header">
                      <span className={`section-badge ${section.type}`}>
                        {section.type === "editable" ? "✏️ modifiable" : "🔒 fixe"}
                      </span>
                      <span className="section-title">{section.title}</span>
                    </div>
                    <div className="section-body">
                      {section.type === "static" ? (
                        <div className="section-content">
                          {inject(section.content, variables)}
                        </div>
                      ) : (
                        <>
                          <span className="edit-label">Contenu</span>
                          <textarea
                            className="section-textarea"
                            value={section.editedContent ?? section.content}
                            onChange={(e) => updateContent(section.id, e.target.value)}
                          />
                        </>
                      )}
                      {section.table && (
                        <table className="preview-table">
                          <thead>
                            <tr>{section.table.headers.map((h) => <th key={h}>{h}</th>)}</tr>
                          </thead>
                          <tbody>
                            {section.table.rows.map((row, i) => (
                              <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>
                            ))}
                          </tbody>
                        </table>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}




