import React from 'react';

export default function ResultsTable({
  title = 'Simulation Results',
  columns = [],
  rows = [],
  emptyMessage = 'Run a simulation to view results.'
}) {
  return (
    <div className="surface-card">
      <div className="surface-card-header">
        <h3 className="surface-card-title">{title}</h3>
        <span className="badge badge-cyan">{rows.length} rows</span>
      </div>

      {rows.length === 0 ? (
        <p className="algo-card-desc">{emptyMessage}</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                {columns.map((col) => (
                  <th key={col.key}>{col.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, rowIndex) => (
                <tr key={row.id ?? rowIndex}>
                  {columns.map((col) => {
                    const value = typeof col.render === 'function'
                      ? col.render(row, rowIndex)
                      : row[col.key];
                    return <td key={col.key}>{value}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}