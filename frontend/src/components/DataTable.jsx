function DataTable({ rows, onDelete, onEditLabel, compact = false }) {
  if (!rows || rows.length === 0) {
    return (
      <div className="empty-state">
        No prediction records found yet. Run Sentiment or Image Classification to populate MongoDB.
      </div>
    );
  }

  return (
    <div className="table-scroll">
      <table className="data-table">
        <thead>
          <tr>
            <th>Type</th>
            <th>Input / Summary</th>
            <th>Label</th>
            <th>Confidence</th>
            <th>Created</th>
            {!compact && <th>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <span className={`type-tag type-${row.type || 'sentiment'}`}>
                  {row.type || 'sentiment'}
                </span>
              </td>
              <td className="text-cell" title={row.text}>
                {row.text || '—'}
              </td>
              <td>
                <span className={`label-badge label-${String(row.label).toLowerCase().split(' ')[0]}`}>
                  {row.label}
                </span>
              </td>
              <td>{typeof row.score === 'number' ? `${Math.round(row.score * 100)}%` : '—'}</td>
              <td className="date-cell">
                {row.created_at ? new Date(row.created_at).toLocaleString() : '—'}
              </td>
              {!compact && (
                <td className="actions-cell">
                  {onEditLabel && (
                    <button
                      type="button"
                      className="btn btn-sm btn-secondary"
                      onClick={() => onEditLabel(row)}
                    >
                      Edit
                    </button>
                  )}
                  {onDelete && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={() => onDelete(row.id)}
                    >
                      Delete
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default DataTable;
