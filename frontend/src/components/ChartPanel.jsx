import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line, Bar } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  Tooltip,
  Legend,
  Filler
);

function ChartPanel({ stats }) {
  const runLabels = stats?.run_labels || ['Run 1', 'Run 2', 'Run 3', 'Run 4'];
  const runs = stats?.runs || [0.72, 0.78, 0.84, 0.88];
  const labels = stats?.labels || ['positive', 'neutral', 'negative'];
  const counts = stats?.counts || [0, 0, 0];

  const lineData = {
    labels: runLabels,
    datasets: [
      {
        label: 'Model Accuracy',
        data: runs,
        borderColor: '#4f46e5',
        backgroundColor: 'rgba(79, 70, 229, 0.14)',
        tension: 0.3,
        fill: true,
        pointRadius: 4,
      },
    ],
  };

  const barData = {
    labels: labels.map((l) => l.charAt(0).toUpperCase() + l.slice(1)),
    datasets: [
      {
        label: 'Sentiment Predictions',
        data: counts,
        backgroundColor: ['#10b981', '#64748b', '#ef4444'],
        borderRadius: 6,
      },
    ],
  };

  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { position: 'bottom' },
    },
  };

  return (
    <div className="charts-grid">
      <div className="card chart-card">
        <h3>Accuracy Progression</h3>
        <div className="chart-box">
          <Line
            data={lineData}
            options={{
              ...commonOptions,
              scales: { y: { min: 0.5, max: 1.0 } },
            }}
          />
        </div>
      </div>
      <div className="card chart-card">
        <h3>Sentiment Class Distribution</h3>
        <div className="chart-box">
          <Bar
            data={barData}
            options={{
              ...commonOptions,
              scales: { y: { beginAtZero: true, ticks: { precision: 0 } } },
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default ChartPanel;
