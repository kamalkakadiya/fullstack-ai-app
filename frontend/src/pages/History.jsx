import { useEffect, useState } from 'react';
import DataTable from '../components/DataTable';
import { deletePrediction, listPredictions, updatePrediction } from '../services/api';

function History() {
  const [rows, setRows] = useState([]);
  const [filterType, setFilterType] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  async function fetchRows(type = filterType) {
    setLoading(true);
    setError('');
    try {
      const data = await listPredictions(type);
      setRows(data.items || []);
    } catch {
      setError('Failed to load prediction records from Flask API.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchRows(filterType);
  }, [filterType]);

  async function handleDelete(id) {
    try {
      await deletePrediction(id);
      setRows((prev) => prev.filter((item) => item.id !== id));
    } catch {
      setError('Could not delete record.');
    }
  }

  async function handleEditLabel(row) {
    const nextLabel = window.prompt('Update prediction label:', row.label);
    if (!nextLabel || nextLabel.trim() === row.label) return;
    try {
      const updated = await updatePrediction(row.id, { label: nextLabel.trim() });
      setRows((prev) => prev.map((item) => (item.id === row.id ? updated : item)));
    } catch {
      setError('Could not update prediction label.');
    }
  }

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Prediction History (MongoDB CRUD)</h1>
          <p className="page-desc">
            Read, filter, update, and delete saved prediction documents via REST API.
          </p>
        </div>
        <div className="filter-bar">
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="select-input"
            aria-label="Filter predictions by type"
          >
            <option value="">All Types</option>
            <option value="sentiment">Sentiment</option>
            <option value="image">Image</option>
          </select>
          <button type="button" className="btn btn-secondary" onClick={() => fetchRows(filterType)}>
            Refresh
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}
      {loading ? (
        <div className="alert alert-info">Loading saved predictions...</div>
      ) : (
        <div className="card">
          <DataTable rows={rows} onDelete={handleDelete} onEditLabel={handleEditLabel} />
        </div>
      )}
    </div>
  );
}

export default History;
