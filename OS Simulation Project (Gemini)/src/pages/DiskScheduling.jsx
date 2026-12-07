import React, { useState } from 'react';
import { runDiskFCFS } from '../algorithms/disk-scheduling/fcfs.js';
import { runSSTF } from '../algorithms/disk-scheduling/sstf.js';
import { runSCAN } from '../algorithms/disk-scheduling/scan.js';
import { runCSCAN } from '../algorithms/disk-scheduling/cscan.js';
import { runLOOK } from '../algorithms/disk-scheduling/look.js';
import { runCLOOK } from '../algorithms/disk-scheduling/clook.js';
import AlgorithmCard from '../components/AlgorithmCard.jsx';
import InputForm from '../components/InputForm.jsx';
import ResultsTable from '../components/ResultsTable.jsx';
import Visualization from '../components/Visualization.jsx';

const DISK_ALGORITHMS = [
  {
    id: 'fcfs',
    title: 'FCFS',
    badgeText: 'Arrival Order',
    badgeVariant: 'cyan',
    description: 'Services cylinder requests in the exact order they arrive.'
  },
  {
    id: 'sstf',
    title: 'SSTF',
    badgeText: 'Closest Track',
    badgeVariant: 'emerald',
    description: 'Always picks the pending request closest to the current disk head position.'
  },
  {
    id: 'scan',
    title: 'SCAN',
    badgeText: 'Elevator',
    badgeVariant: 'amber',
    description: 'Moves toward one end of the disk, services requests, reverses at boundary, and continues.'
  },
  {
    id: 'cscan',
    title: 'C-SCAN',
    badgeText: 'Circular',
    badgeVariant: 'violet',
    description: 'Moves in one direction to the end boundary, jumps to the opposite end, and resumes.'
  },
  {
    id: 'look',
    title: 'LOOK',
    badgeText: 'End-Request Turn',
    badgeVariant: 'indigo',
    description: 'Like SCAN, but reverses at the last request in the current direction rather than the disk edge.'
  },
  {
    id: 'clook',
    title: 'C-LOOK',
    badgeText: 'Circular Jump',
    badgeVariant: 'rose',
    description: 'Jumps directly from the farthest request in one direction to the farthest request on the other side.'
  }
];

const DEFAULT_REQUESTS = '98, 183, 37, 122, 14, 124, 65, 67';
const DEFAULT_HEAD = '53';
const DEFAULT_MIN = '0';
const DEFAULT_MAX = '199';
const DEFAULT_DIRECTION = 'high';

function runDiskAlgo(algoId, requests, head, options) {
  switch (algoId) {
    case 'sstf':
      return runSSTF(requests, head, options);
    case 'scan':
      return runSCAN(requests, head, options);
    case 'cscan':
      return runCSCAN(requests, head, options);
    case 'look':
      return runLOOK(requests, head, options);
    case 'clook':
      return runCLOOK(requests, head, options);
    case 'fcfs':
    default:
      return runDiskFCFS(requests, head, options);
  }
}

export default function DiskScheduling() {
  const [selectedAlgo, setSelectedAlgo] = useState('fcfs');
  const [requestsInput, setRequestsInput] = useState(DEFAULT_REQUESTS);
  const [headInput, setHeadInput] = useState(DEFAULT_HEAD);
  const [minCylinder, setMinCylinder] = useState(DEFAULT_MIN);
  const [maxCylinder, setMaxCylinder] = useState(DEFAULT_MAX);
  const [direction, setDirection] = useState(DEFAULT_DIRECTION);
  const [result, setResult] = useState(() =>
    runDiskFCFS(DEFAULT_REQUESTS, DEFAULT_HEAD, {
      minCylinder: 0,
      maxCylinder: 199,
      direction: 'high'
    })
  );
  const [error, setError] = useState('');

  const handleSimulate = (
    algoId = selectedAlgo,
    reqs = requestsInput,
    head = headInput,
    minCyl = minCylinder,
    maxCyl = maxCylinder,
    dir = direction
  ) => {
    setError('');
    try {
      const output = runDiskAlgo(algoId, reqs, head, {
        minCylinder: Number(minCyl),
        maxCylinder: Number(maxCyl),
        direction: dir
      });
      setResult(output);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSelectAlgo = (algoId) => {
    setSelectedAlgo(algoId);
    handleSimulate(algoId);
  };

  const handleReset = () => {
    setRequestsInput(DEFAULT_REQUESTS);
    setHeadInput(DEFAULT_HEAD);
    setMinCylinder(DEFAULT_MIN);
    setMaxCylinder(DEFAULT_MAX);
    setDirection(DEFAULT_DIRECTION);
    setError('');
    setResult(
      runDiskAlgo(selectedAlgo, DEFAULT_REQUESTS, DEFAULT_HEAD, {
        minCylinder: 0,
        maxCylinder: 199,
        direction: 'high'
      })
    );
  };

  const moveColumns = [
    { key: 'step', label: 'Step', render: (_, idx) => <span className="mono">{idx + 1}</span> },
    { key: 'from', label: 'From Cylinder', render: (r) => <span className="mono">{r.from}</span> },
    { key: 'to', label: 'To Cylinder', render: (r) => <span className="mono">{r.to}</span> },
    {
      key: 'seekDistance',
      label: 'Seek Distance',
      render: (r) => <span className="mono">{r.seekDistance}</span>
    }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Disk Scheduling</h1>
          <p className="page-description">
            Simulate FCFS, SSTF, SCAN, C-SCAN, LOOK, and C-LOOK with customizable cylinder bounds
            (default 0–199) and initial head direction.
          </p>
        </div>
      </div>

      <div className="grid-3">
        {DISK_ALGORITHMS.map((algo) => (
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
        title="Disk Head & Request Parameters"
        onSubmit={() => handleSimulate()}
        onReset={handleReset}
        errorMessage={error}
      >
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="disk-head">Initial Head Position</label>
            <input
              id="disk-head"
              type="number"
              className="form-input"
              value={headInput}
              onChange={(e) => setHeadInput(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="disk-min">Min Cylinder</label>
            <input
              id="disk-min"
              type="number"
              min="0"
              className="form-input"
              value={minCylinder}
              onChange={(e) => setMinCylinder(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="disk-max">Max Cylinder</label>
            <input
              id="disk-max"
              type="number"
              min="1"
              className="form-input"
              value={maxCylinder}
              onChange={(e) => setMaxCylinder(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="disk-dir">Initial Direction</label>
            <select
              id="disk-dir"
              className="form-select"
              value={direction}
              onChange={(e) => setDirection(e.target.value)}
            >
              <option value="high">Toward Higher Cylinders (↑)</option>
              <option value="low">Toward Lower Cylinders (↓)</option>
            </select>
          </div>
        </div>

        <div className="form-field">
          <label className="form-label" htmlFor="disk-reqs">
            Cylinder Request Queue (comma or space separated)
          </label>
          <input
            id="disk-reqs"
            className="form-input mono"
            value={requestsInput}
            onChange={(e) => setRequestsInput(e.target.value)}
          />
        </div>
      </InputForm>

      {result && (
        <>
          <div className="metrics-grid">
            <div className="metric-box">
              <div className="metric-label">Total Seek Time</div>
              <div className="metric-value">{result.totalSeekTime}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Average Seek Time</div>
              <div className="metric-value">{result.averageSeekTime}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Cylinder Range</div>
              <div className="metric-value">
                {result.minCylinder}–{result.maxCylinder}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Head Stops</div>
              <div className="metric-value">{result.sequence.length}</div>
            </div>
          </div>

          <Visualization
            title={`${result.algorithm} — Head Movement Path`}
            badgeText={`Start: ${result.initialHead}`}
            badgeVariant="amber"
          >
            <p className="mono" style={{ marginBottom: '14px', fontSize: '0.88rem', color: 'var(--accent-cyan)' }}>
              Path: {result.fullPath.join(' → ')}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {result.fullPath.map((cyl, idx) => {
                const span = Math.max(1, result.maxCylinder - result.minCylinder);
                const pct = Math.min(
                  100,
                  Math.max(0, ((cyl - result.minCylinder) / span) * 100)
                );
                return (
                  <div
                    key={`${cyl}-${idx}`}
                    style={{
                      display: 'grid',
                      gridTemplateColumns: '74px 1fr 56px',
                      alignItems: 'center',
                      gap: '10px',
                      fontSize: '0.8rem'
                    }}
                  >
                    <span className="mono" style={{ color: 'var(--text-secondary)' }}>
                      {idx === 0 ? 'Head' : `Move ${idx}`}
                    </span>
                    <div
                      style={{
                        height: '10px',
                        borderRadius: '999px',
                        background: 'var(--bg-input)',
                        overflow: 'hidden'
                      }}
                    >
                      <div
                        style={{
                          width: `${Math.max(pct, 3)}%`,
                          height: '100%',
                          background:
                            idx === 0
                              ? 'var(--accent-emerald)'
                              : 'linear-gradient(90deg, var(--accent-amber), var(--accent-cyan))'
                        }}
                      />
                    </div>
                    <span className="mono" style={{ textAlign: 'right' }}>{cyl}</span>
                  </div>
                );
              })}
            </div>
          </Visualization>

          <ResultsTable
            title="Seek Step Breakdown"
            columns={moveColumns}
            rows={result.moves}
          />
        </>
      )}
    </div>
  );
}