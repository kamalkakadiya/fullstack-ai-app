import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import StatCard from '../components/StatCard';
import ChartPanel from '../components/ChartPanel';
import DataTable from '../components/DataTable';
import { getStats } from '../services/api';

function Home() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    getStats()
      .then((data) => {
        if (active) setStats(data);
      })
      .catch(() => {
        if (active) setError('Unable to reach Flask API. Start backend on port 5000.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Intelligent Web Dashboard</h1>
          <p className="page-desc">
            End-to-end React + Flask + MongoDB platform implementing Experiments 5–12.
          </p>
        </div>
        <div className="quick-actions">
          <Link to="/sentiment" className="btn btn-primary">
            Analyze Sentiment
          </Link>
          <Link to="/classify" className="btn btn-secondary">
            Classify Image
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading && <div className="alert alert-info">Loading live metrics from Flask API...</div>}

      <div className="stats-grid">
        <StatCard
          title="Total Predictions"
          value={stats ? stats.total_predictions : '—'}
          subtitle={`${stats?.sentiment_predictions ?? 0} text · ${stats?.image_predictions ?? 0} image`}
          accent="indigo"
        />
        <StatCard
          title="Baseline Accuracy"
          value={stats ? `${Math.round(stats.accuracy * 100)}%` : '—'}
          subtitle={`Precision ${Math.round((stats?.precision || 0) * 100)}% · Recall ${Math.round((stats?.recall || 0) * 100)}%`}
          accent="emerald"
        />
        <StatCard
          title="Avg Confidence"
          value={stats ? `${Math.round(stats.avg_confidence * 100)}%` : '—'}
          subtitle="Live average across stored records"
          accent="amber"
        />
      </div>

      <ChartPanel stats={stats} />

      <div className="card">
        <div className="card-header-row">
          <h3>Recent Predictions</h3>
          <Link to="/history" className="text-link">
            View full MongoDB history →
          </Link>
        </div>
        <DataTable rows={stats?.recent_predictions || []} compact />
      </div>
    </div>
  );
}

export default Home;
