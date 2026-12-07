import React from 'react';

function getStatusBadge(status) {
  switch (status) {
    case 'Running':
      return <span className="badge badge-emerald">Running</span>;
    case 'Completed':
      return <span className="badge badge-cyan">Completed</span>;
    case 'Waiting':
      return <span className="badge badge-amber">Waiting</span>;
    default:
      return <span className="badge badge-violet">Ready</span>;
  }
}

export default function TaskManagerTable({
  processes = [],
  onRemoveProcess,
  showPriority = true
}) {
  return (
    <div className="surface-card">
      <div className="surface-card-header">
        <h3 className="surface-card-title">Simulated Process Table</h3>
        <span className="badge badge-cyan">{processes.length} processes</span>
      </div>

      {processes.length === 0 ? (
        <p className="algo-card-desc">No simulated processes in the queue. Add one above to begin.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>PID</th>
                <th>Arrival</th>
                <th>Burst</th>
                {showPriority && <th>Priority</th>}
                <th>Status</th>
                <th>Start</th>
                <th>Completion</th>
                <th>Turnaround</th>
                <th>Waiting</th>
                {onRemoveProcess && <th>Action</th>}
              </tr>
            </thead>
            <tbody>
              {processes.map((proc, index) => (
                <tr key={`${proc.id}-${index}`}>
                  <td className="mono" style={{ fontWeight: 600 }}>{proc.id}</td>
                  <td className="mono">{proc.arrivalTime}</td>
                  <td className="mono">{proc.burstTime}</td>
                  {showPriority && <td className="mono">{proc.priority ?? 1}</td>}
                  <td>{getStatusBadge(proc.status || 'Ready')}</td>
                  <td className="mono">{proc.startTime ?? '—'}</td>
                  <td className="mono">{proc.completionTime ?? '—'}</td>
                  <td className="mono">{proc.turnaroundTime ?? '—'}</td>
                  <td className="mono">{proc.waitingTime ?? '—'}</td>
                  {onRemoveProcess && (
                    <td>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onRemoveProcess(index)}
                      >
                        Remove
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}