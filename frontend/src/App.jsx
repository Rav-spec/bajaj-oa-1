import React, { useState } from 'react';

export default function App() {
  const [inputData, setInputData] = useState('A->B\nA->C\nB->D');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [response, setResponse] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResponse(null);

    const lines = inputData
      .split('\n')
      .map((line) => line.trim())
      .filter((line) => line.length > 0);

    try {
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const res = await fetch(`${apiUrl}/bfhl`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: lines }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${res.status}`);
      }

      const data = await res.json();
      setResponse(data);
    } catch (err) {
      setError(err.message || 'Failed to connect to the backend server. Make sure it is running.');
    } finally {
      setLoading(false);
    }
  };

  const RenderTree = ({ node, childrenObj }) => {
    const keys = Object.keys(childrenObj);
    return (
      <div className="tree-node">
        <div className="node-label">
          <span className="node-icon">🌲</span>
          <span className="node-name">{node}</span>
        </div>
        {keys.length > 0 && (
          <div className="node-children">
            {keys.map((child) => (
              <RenderTree key={child} node={child} childrenObj={childrenObj[child]} />
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <div className="header-badge">Chitkara Challenge</div>
        <h1 id="app-title">Forest Graph Engine</h1>
        <p className="app-subtitle">
          Submit list of directed edges to validate format, remove duplicates, handle multiple parents,
          detect cycles, and construct hierarchies instantly.
        </p>
      </header>

      <main className="app-content">
        <section className="input-card card">
          <h2>Input Graph Edges</h2>
          <p className="card-desc">Enter each directed edge on a new line (e.g., A-&gt;B).</p>
          <form onSubmit={handleSubmit} id="graph-form">
            <textarea
              id="edges-textarea"
              value={inputData}
              onChange={(e) => setInputData(e.target.value)}
              placeholder="A->B&#10;A->C&#10;B->D"
              rows={8}
              disabled={loading}
            />
            <button type="submit" id="submit-btn" disabled={loading}>
              {loading ? (
                <>
                  <span className="spinner"></span>
                  Processing Forest...
                </>
              ) : (
                'Construct Forest'
              )}
            </button>
          </form>
        </section>

        {error && (
          <div className="error-alert" id="error-message">
            <span className="error-icon">⚠️</span>
            <div className="error-text">
              <strong>Error:</strong> {error}
            </div>
          </div>
        )}

        {response && (
          <div className="results-container" id="results-section">
            {/* Meta Card */}
            <div className="meta-card card">
              <h3>Submission Metadata</h3>
              <div className="meta-grid">
                <div className="meta-item">
                  <span className="meta-label">User ID</span>
                  <span className="meta-value">{response.user_id}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Email ID</span>
                  <span className="meta-value">{response.email_id}</span>
                </div>
                <div className="meta-item">
                  <span className="meta-label">Roll Number</span>
                  <span className="meta-value">{response.college_roll_number}</span>
                </div>
              </div>
            </div>

            {/* Summary Card */}
            <div className="summary-card card">
              <h3>Forest Summary</h3>
              <div className="summary-grid">
                <div className="summary-item">
                  <span className="summary-count">{response.summary.total_trees}</span>
                  <span className="summary-label">Total Trees</span>
                </div>
                <div className="summary-item">
                  <span className="summary-count">{response.summary.total_cycles}</span>
                  <span className="summary-label">Total Cycles</span>
                </div>
                <div className="summary-item">
                  <span className="summary-count highlight">
                    {response.summary.largest_tree_root || 'N/A'}
                  </span>
                  <span className="summary-label">Largest Tree Root</span>
                </div>
              </div>
            </div>

            {/* Hierarchies Section */}
            <div className="hierarchies-section">
              <h3>Connected Components &amp; Trees</h3>
              {response.hierarchies.length === 0 ? (
                <div className="empty-state">No valid graphs constructed. Enter valid edges above.</div>
              ) : (
                <div className="hierarchies-grid">
                  {response.hierarchies.map((hierarchy, idx) => (
                    <div key={idx} className="hierarchy-card card">
                      <div className="hierarchy-header">
                        <span className="component-index">Component #{idx + 1}</span>
                        {hierarchy.has_cycle ? (
                          <span className="badge badge-danger">Cycle Detected</span>
                        ) : (
                          <span className="badge badge-success">Tree (Depth: {hierarchy.depth})</span>
                        )}
                      </div>
                      <div className="hierarchy-details">
                        <div className="hierarchy-root-label">
                          Root Node: <strong>{hierarchy.root}</strong>
                        </div>
                        {hierarchy.has_cycle ? (
                          <div className="cycle-visualization">
                            <div className="cycle-graphic">🔁</div>
                            <p>This connected component contains a cycle. Tree rendering is disabled.</p>
                          </div>
                        ) : (
                          <div className="tree-visualization">
                            <RenderTree
                              node={hierarchy.root}
                              childrenObj={hierarchy.tree[hierarchy.root]}
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Filtered Data Section */}
            <div className="filtered-grid">
              {/* Invalid Entries */}
              <div className="filtered-card card">
                <h3>Invalid Entries ({response.invalid_entries.length})</h3>
                {response.invalid_entries.length === 0 ? (
                  <p className="no-entries">No invalid entries detected.</p>
                ) : (
                  <div className="tags-container">
                    {response.invalid_entries.map((item, idx) => (
                      <span key={idx} className="tag tag-invalid">
                        {item === '' ? '"" (Empty)' : item}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Duplicate Edges */}
              <div className="filtered-card card">
                <h3>Duplicate Edges ({response.duplicate_edges.length})</h3>
                {response.duplicate_edges.length === 0 ? (
                  <p className="no-entries">No duplicate edges detected.</p>
                ) : (
                  <div className="tags-container">
                    {response.duplicate_edges.map((item, idx) => (
                      <span key={idx} className="tag tag-duplicate">
                        {item}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      <footer className="app-footer">
        <p>&copy; 2026 Chitkara Full Stack Engineering Challenge Submission. All Rights Reserved.</p>
      </footer>
    </div>
  );
}
