import React, { useState } from 'react';
import { runBankersSafetyCheck } from '../algorithms/deadlock-avoidance/bankers.js';
import InputForm from '../components/InputForm.jsx';
import ResultsTable from '../components/ResultsTable.jsx';
import Visualization from '../components/Visualization.jsx';

const DEFAULT_PROCESS_IDS = ['P0', 'P1', 'P2', 'P3', 'P4'];
const DEFAULT_ALLOCATION = [
  [0, 1, 0],
  [2, 0, 0],
  [3, 0, 2],
  [2, 1, 1],
  [0, 0, 2]
];
const DEFAULT_MAX = [
  [7, 5, 3],
  [3, 2, 2],
  [9, 0, 2],
  [2, 2, 2],
  [4, 3, 3]
];
const DEFAULT_AVAILABLE = [3, 3, 2];

function clone2D(matrix) {
  return matrix.map((row) => [...row]);
}

export default function BankersAlgorithm() {
  const [processIds, setProcessIds] = useState([...DEFAULT_PROCESS_IDS]);
  const [allocation, setAllocation] = useState(() => clone2D(DEFAULT_ALLOCATION));
  const [maxDemand, setMaxDemand] = useState(() => clone2D(DEFAULT_MAX));
  const [available, setAvailable] = useState([...DEFAULT_AVAILABLE]);
  const [result, setResult] = useState(() =>
    runBankersSafetyCheck({
      processIds: DEFAULT_PROCESS_IDS,
      allocation: DEFAULT_ALLOCATION,
      maxDemand: DEFAULT_MAX,
      available: DEFAULT_AVAILABLE
    })
  );
  const [error, setError] = useState('');

  const resourceCount = available.length;

  const handleCellChange = (setter, rIdx, cIdx, val) => {
    setter((prev) =>
      prev.map((row, i) =>
        i === rIdx ? row.map((cell, j) => (j === cIdx ? val : cell)) : row
      )
    );
  };

  const handleAddProcess = () => {
    const nextIdx = processIds.length;
    setProcessIds((prev) => [...prev, `P${nextIdx}`]);
    setAllocation((prev) => [...prev, Array(resourceCount).fill(0)]);
    setMaxDemand((prev) => [...prev, Array(resourceCount).fill(0)]);
  };

  const handleRemoveProcess = (rIdx) => {
    if (processIds.length <= 1) return;
    setProcessIds((prev) => prev.filter((_, i) => i !== rIdx));
    setAllocation((prev) => prev.filter((_, i) => i !== rIdx));
    setMaxDemand((prev) => prev.filter((_, i) => i !== rIdx));
  };

  const handleAddResource = () => {
    setAvailable((prev) => [...prev, 1]);
    setAllocation((prev) => prev.map((row) => [...row, 0]));
    setMaxDemand((prev) => prev.map((row) => [...row, 1]));
  };

  const handleRemoveResource = (cIdx) => {
    if (resourceCount <= 1) return;
    setAvailable((prev) => prev.filter((_, j) => j !== cIdx));
    setAllocation((prev) => prev.map((row) => row.filter((_, j) => j !== cIdx)));
    setMaxDemand((prev) => prev.map((row) => row.filter((_, j) => j !== cIdx)));
  };

  const handleRunCheck = () => {
    setError('');
    try {
      const output = runBankersSafetyCheck({
        processIds,
        allocation,
        maxDemand,
        available
      });
      setResult(output);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleReset = () => {
    setProcessIds([...DEFAULT_PROCESS_IDS]);
    setAllocation(clone2D(DEFAULT_ALLOCATION));
    setMaxDemand(clone2D(DEFAULT_MAX));
    setAvailable([...DEFAULT_AVAILABLE]);
    setError('');
    setResult(
      runBankersSafetyCheck({
        processIds: DEFAULT_PROCESS_IDS,
        allocation: DEFAULT_ALLOCATION,
        maxDemand: DEFAULT_MAX,
        available: DEFAULT_AVAILABLE
      })
    );
  };

  const needRows = result
    ? result.processIds.map((pid, idx) => ({
        id: pid,
        processId: pid,
        allocation: result.allocation[idx].join('  '),
        max: result.maxDemand[idx].join('  '),
        need: result.need[idx].join('  ')
      }))
    : [];

  const needColumns = [
    { key: 'processId', label: 'Process', render: (r) => <span className="mono">{r.processId}</span> },
    { key: 'allocation', label: 'Allocation', render: (r) => <span className="mono">{r.allocation}</span> },
    { key: 'max', label: 'Max', render: (r) => <span className="mono">{r.max}</span> },
    {
      key: 'need',
      label: 'Need (Max − Alloc)',
      render: (r) => (
        <span className="mono" style={{ color: 'var(--accent-cyan)', fontWeight: 600 }}>
          {r.need}
        </span>
      )
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Banker&apos;s Algorithm</h1>
          <p className="page-description">
            Deadlock avoidance safety verification, Need matrix calculation, and safe-sequence
            detection.
          </p>
        </div>
      </div>

      <InputForm
        title="Resource Matrices & Available Vector"
        submitLabel="Run Safety Check"
        onSubmit={handleRunCheck}
        onReset={handleReset}
        errorMessage={error}
      >
        <div className="btn-group">
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddProcess}>
            + Add Process
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddResource}>
            + Add Resource Type
          </button>
        </div>

        <div className="form-field">
          <label className="form-label">Available Resources Vector</label>
          <div className="form-grid">
            {available.map((val, cIdx) => (
              <div key={cIdx} className="form-field">
                <label className="form-label" htmlFor={`avail-${cIdx}`}>
                  R{cIdx} Available
                </label>
                <input
                  id={`avail-${cIdx}`}
                  type="number"
                  min="0"
                  className="form-input mono"
                  value={val}
                  onChange={(e) =>
                    setAvailable((prev) =>
                      prev.map((item, j) => (j === cIdx ? e.target.value : item))
                    )
                  }
                />
              </div>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Process</th>
                {Array.from({ length: resourceCount }, (_, cIdx) => (
                  <th key={`alloc-h-${cIdx}`}>
                    Alloc R{cIdx}{' '}
                    {resourceCount > 1 && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => handleRemoveResource(cIdx)}
                        title={`Remove R${cIdx}`}
                      >
                        ✕
                      </button>
                    )}
                  </th>
                ))}
                {Array.from({ length: resourceCount }, (_, cIdx) => (
                  <th key={`max-h-${cIdx}`}>Max R{cIdx}</th>
                ))}
                <th>Remove</th>
              </tr>
            </thead>
            <tbody>
              {processIds.map((pid, rIdx) => (
                <tr key={rIdx}>
                  <td>
                    <input
                      className="form-input mono"
                      value={pid}
                      onChange={(e) =>
                        setProcessIds((prev) =>
                          prev.map((item, i) => (i === rIdx ? e.target.value : item))
                        )
                      }
                    />
                  </td>
                  {Array.from({ length: resourceCount }, (_, cIdx) => (
                    <td key={`alloc-${rIdx}-${cIdx}`}>
                      <input
                        type="number"
                        min="0"
                        className="form-input mono"
                        value={allocation[rIdx]?.[cIdx] ?? 0}
                        onChange={(e) =>
                          handleCellChange(setAllocation, rIdx, cIdx, e.target.value)
                        }
                      />
                    </td>
                  ))}
                  {Array.from({ length: resourceCount }, (_, cIdx) => (
                    <td key={`max-${rIdx}-${cIdx}`}>
                      <input
                        type="number"
                        min="0"
                        className="form-input mono"
                        value={maxDemand[rIdx]?.[cIdx] ?? 0}
                        onChange={(e) =>
                          handleCellChange(setMaxDemand, rIdx, cIdx, e.target.value)
                        }
                      />
                    </td>
                  ))}
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={processIds.length <= 1}
                      onClick={() => handleRemoveProcess(rIdx)}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </InputForm>

      {result && (
        <>
          <div
            className={`alert-banner ${result.isSafe ? 'alert-success' : 'alert-error'}`}
            role="status"
          >
            {result.isSafe ? (
              <>
                <strong>Safe State Detected.</strong> Safe Sequence:{' '}
                <span className="mono" style={{ fontWeight: 700 }}>
                  &lt; {result.safeSequence.join(' → ')} &gt;
                </span>
              </>
            ) : (
              <>
                <strong>Unsafe State Detected!</strong> No complete safe sequence exists. Unfinished
                processes:{' '}
                <span className="mono" style={{ fontWeight: 700 }}>
                  {result.unfinishedProcesses.join(', ')}
                </span>
              </>
            )}
          </div>

          <ResultsTable
            title="Allocation, Max & Remaining Need Matrix"
            columns={needColumns}
            rows={needRows}
          />

          <Visualization
            title="Safety Algorithm Step Trace"
            badgeText={`${result.executionSteps.length} steps`}
            badgeVariant={result.isSafe ? 'emerald' : 'rose'}
          >
            {result.executionSteps.length === 0 ? (
              <p className="algo-card-desc">
                No process could satisfy its Need vector against the current Available resources.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {result.executionSteps.map((st) => (
                  <div key={st.step} className="metric-box">
                    <div style={{ fontWeight: 600, marginBottom: '4px' }}>
                      Step {st.step}: Process <span className="mono">{st.processId}</span> executes
                    </div>
                    <div className="mono" style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      Need: [{st.need.join(', ')}] ≤ Work: [{st.workBefore.join(', ')}] → Updated
                      Work: [{st.workAfter.join(', ')}]
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Visualization>
        </>
      )}
    </div>
  );
}