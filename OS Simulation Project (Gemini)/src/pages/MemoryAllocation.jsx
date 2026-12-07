import React, { useState } from 'react';
import { runFirstFit } from '../algorithms/memory-allocation/firstFit.js';
import { runBestFit } from '../algorithms/memory-allocation/bestFit.js';
import { runWorstFit } from '../algorithms/memory-allocation/worstFit.js';
import AlgorithmCard from '../components/AlgorithmCard.jsx';
import InputForm from '../components/InputForm.jsx';
import ResultsTable from '../components/ResultsTable.jsx';
import Visualization from '../components/Visualization.jsx';

const MEMORY_ALGORITHMS = [
  {
    id: 'first-fit',
    title: 'First Fit',
    badgeText: 'First Match',
    badgeVariant: 'cyan',
    description: 'Allocates the process to the first free memory block large enough to hold it.'
  },
  {
    id: 'best-fit',
    title: 'Best Fit',
    badgeText: 'Smallest Hole',
    badgeVariant: 'emerald',
    description: 'Allocates the process to the free block that leaves the smallest remaining space.'
  },
  {
    id: 'worst-fit',
    title: 'Worst Fit',
    badgeText: 'Largest Hole',
    badgeVariant: 'violet',
    description: 'Allocates the process to the largest available free block.'
  }
];

const DEFAULT_BLOCKS = [
  { id: 'B1', size: 100 },
  { id: 'B2', size: 500 },
  { id: 'B3', size: 200 },
  { id: 'B4', size: 300 },
  { id: 'B5', size: 600 }
];

const DEFAULT_PROCS = [
  { id: 'P1', size: 212 },
  { id: 'P2', size: 417 },
  { id: 'P3', size: 112 },
  { id: 'P4', size: 426 }
];

function runMemoryAlgo(algoId, blocks, procs) {
  switch (algoId) {
    case 'best-fit':
      return runBestFit(blocks, procs);
    case 'worst-fit':
      return runWorstFit(blocks, procs);
    case 'first-fit':
    default:
      return runFirstFit(blocks, procs);
  }
}

export default function MemoryAllocation() {
  const [selectedAlgo, setSelectedAlgo] = useState('first-fit');
  const [blocks, setBlocks] = useState(DEFAULT_BLOCKS);
  const [procs, setProcs] = useState(DEFAULT_PROCS);
  const [result, setResult] = useState(() => runFirstFit(DEFAULT_BLOCKS, DEFAULT_PROCS));
  const [error, setError] = useState('');

  const handleSimulate = (algoId = selectedAlgo, bList = blocks, pList = procs) => {
    setError('');
    try {
      setResult(runMemoryAlgo(algoId, bList, pList));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSelectAlgo = (algoId) => {
    setSelectedAlgo(algoId);
    handleSimulate(algoId);
  };

  const handleReset = () => {
    setBlocks(DEFAULT_BLOCKS);
    setProcs(DEFAULT_PROCS);
    setError('');
    setResult(runMemoryAlgo(selectedAlgo, DEFAULT_BLOCKS, DEFAULT_PROCS));
  };

  const processColumns = [
    { key: 'id', label: 'Process', render: (r) => <span className="mono">{r.id}</span> },
    { key: 'size', label: 'Size', render: (r) => <span className="mono">{r.size}</span> },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <span className={`badge ${r.allocatedBlockId ? 'badge-emerald' : 'badge-rose'}`}>
          {r.status}
        </span>
      )
    },
    {
      key: 'allocatedBlockId',
      label: 'Block',
      render: (r) => <span className="mono">{r.allocatedBlockId ?? 'None'}</span>
    },
    {
      key: 'internalFragmentation',
      label: 'Internal Frag.',
      render: (r) => <span className="mono">{r.allocatedBlockId ? r.internalFragmentation : '—'}</span>
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Contiguous Memory Allocation</h1>
          <p className="page-description">
            Evaluate First Fit, Best Fit, and Worst Fit strategies on fixed partition sizes and
            process memory requests.
          </p>
        </div>
      </div>

      <div className="grid-3">
        {MEMORY_ALGORITHMS.map((algo) => (
          <AlgorithmCard
            key={algo.id}
            title={algo.title}
            description={algo.description}
            badgeText={algo.badgeText}
            badgeVariant={algo.badgeVariant}
            selected={selectedAlgo === algo.id}
            onSelect={() => handleSelectAlgo(algo.id)}
          />
        ))}
      </div>

      <InputForm
        title="Memory Blocks & Process Requests"
        onSubmit={() => handleSimulate()}
        onReset={handleReset}
        errorMessage={error}
      >
        <div className="grid-2">
          <div>
            <div className="surface-card-header">
              <h4 className="surface-card-title">Memory Blocks</h4>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setBlocks((prev) => [...prev, { id: `B${prev.length + 1}`, size: 250 }])
                }
              >
                + Block
              </button>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Block ID</th>
                    <th>Size</th>
                    <th>Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {blocks.map((blk, idx) => (
                    <tr key={idx}>
                      <td>
                        <input
                          className="form-input"
                          value={blk.id}
                          onChange={(e) =>
                            setBlocks((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, id: e.target.value } : item
                              )
                            )
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          className="form-input"
                          value={blk.size}
                          onChange={(e) =>
                            setBlocks((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, size: e.target.value } : item
                              )
                            )
                          }
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={blocks.length <= 1}
                          onClick={() =>
                            setBlocks((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div>
            <div className="surface-card-header">
              <h4 className="surface-card-title">Processes</h4>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() =>
                  setProcs((prev) => [...prev, { id: `P${prev.length + 1}`, size: 150 }])
                }
              >
                + Process
              </button>
            </div>
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Process ID</th>
                    <th>Size</th>
                    <th>Remove</th>
                  </tr>
                </thead>
                <tbody>
                  {procs.map((proc, idx) => (
                    <tr key={idx}>
                      <td>
                        <input
                          className="form-input"
                          value={proc.id}
                          onChange={(e) =>
                            setProcs((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, id: e.target.value } : item
                              )
                            )
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="number"
                          min="1"
                          className="form-input"
                          value={proc.size}
                          onChange={(e) =>
                            setProcs((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, size: e.target.value } : item
                              )
                            )
                          }
                        />
                      </td>
                      <td>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={procs.length <= 1}
                          onClick={() =>
                            setProcs((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </InputForm>

      {result && (
        <>
          <div className="metrics-grid">
            <div className="metric-box">
              <div className="metric-label">Allocated Processes</div>
              <div className="metric-value">
                {result.summary.allocatedCount} / {result.summary.totalProcesses}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Internal Fragmentation</div>
              <div className="metric-value">{result.summary.totalInternalFragmentation}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">External Fragmentation</div>
              <div className="metric-value">{result.summary.externalFragmentation}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Remaining Free Space</div>
              <div className="metric-value">{result.summary.totalFreeMemory}</div>
            </div>
          </div>

          <Visualization
            title={`${result.algorithm} — Memory Block Map`}
            badgeText={`${result.blocks.length} blocks`}
            badgeVariant="indigo"
          >
            <div className="grid-3">
              {result.blocks.map((blk) => {
                const usedPct =
                  blk.initialSize > 0
                    ? Math.round((blk.allocatedProcessSize / blk.initialSize) * 100)
                    : 0;
                return (
                  <div
                    key={blk.id}
                    className="metric-box"
                    style={{
                      borderColor: blk.allocatedProcessId
                        ? 'rgba(56, 189, 248, 0.45)'
                        : 'var(--border-subtle)'
                    }}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        marginBottom: '6px'
                      }}
                    >
                      <span className="mono" style={{ fontWeight: 700 }}>{blk.id}</span>
                      <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                        Total: {blk.initialSize}
                      </span>
                    </div>
                    <div
                      style={{
                        height: '10px',
                        borderRadius: '999px',
                        background: 'var(--bg-input)',
                        overflow: 'hidden',
                        marginBottom: '8px'
                      }}
                    >
                      <div
                        style={{
                          width: `${usedPct}%`,
                          height: '100%',
                          background: blk.allocatedProcessId
                            ? 'linear-gradient(90deg, var(--accent-cyan), var(--accent-indigo))'
                            : 'transparent'
                        }}
                      />
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                      {blk.allocatedProcessId ? (
                        <>
                          Process <strong className="mono">{blk.allocatedProcessId}</strong> (
                          {blk.allocatedProcessSize}) • Free left:{' '}
                          <strong className="mono">{blk.remainingSize}</strong>
                        </>
                      ) : (
                        <>Free block ({blk.remainingSize} available)</>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </Visualization>

          <ResultsTable
            title="Process Allocation Details"
            columns={processColumns}
            rows={result.processes}
          />
        </>
      )}
    </div>
  );
}