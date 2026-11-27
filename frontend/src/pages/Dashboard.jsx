import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import ChartPanel from '../components/ChartPanel';
import { getStats } from '../services/api';

function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function loadStats() {
    setLoading(true);
    setError('');
    try {
      const data = await getStats();
      setStats(data);
    } catch {
      setError('Failed to load dashboard metrics from GET /api/stats.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStats();
  }, []);

  const matrix = stats?.confusion_matrix;

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Model Performance Dashboard</h1>
          <p className="page-desc">
            Experiment 7: Live statistics from MongoDB visualized with Chart.js.
          </p>
        </div>
        <button type="button" className="btn btn-secondary" onClick={loadStats} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh Metrics'}
        </button>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <StatCard
          title="Accuracy"
          value={stats ? `${Math.round(stats.accuracy * 100)}%` : '—'}
          subtitle="Evaluation benchmark"
          accent="indigo"
        />
        <StatCard
          title="Precision"
          value={stats ? `${Math.round(stats.precision * 100)}%` : '—'}
          subtitle="Macro-averaged"
          accent="emerald"
        />
        <StatCard
          title="Recall"
          value={stats ? `${Math.round(stats.recall * 100)}%` : '—'}
          subtitle="Macro-averaged"
          accent="amber"
        />
      </div>

      <ChartPanel stats={stats} />

      {matrix && (
        <div className="card">
          <h3>Confusion Matrix (Actual vs Predicted)</h3>
          <div className="table-scroll">
            <table className="confusion-table">
              <thead>
                <tr>
                  <th>Actual \ Predicted</th>
                  {matrix.labels.map((lbl) => (
                    <th key={lbl}>{lbl}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrix.matrix.map((row, rowIdx) => (
                  <tr key={matrix.labels[rowIdx]}>
                    <th>{matrix.labels[rowIdx]}</th>
                    {row.map((val, colIdx) => (
                      <td
                        key={`${rowIdx}-${colIdx}`}
                        className={rowIdx === colIdx ? 'cm-diag' : 'cm-off'}
                      >
                        {val}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default Dashboard;
