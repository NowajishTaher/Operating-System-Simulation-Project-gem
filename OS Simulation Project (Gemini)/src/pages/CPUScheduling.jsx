import React, { useState } from 'react';
import { runFCFS } from '../algorithms/cpu-scheduling/fcfs.js';
import { runSJF } from '../algorithms/cpu-scheduling/sjf.js';
import { runSRTF } from '../algorithms/cpu-scheduling/srtf.js';
import { runPriorityScheduling } from '../algorithms/cpu-scheduling/priority.js';
import { runRoundRobin } from '../algorithms/cpu-scheduling/roundRobin.js';
import AlgorithmCard from '../components/AlgorithmCard.jsx';
import InputForm from '../components/InputForm.jsx';
import ResultsTable from '../components/ResultsTable.jsx';
import GanttChart from '../components/GanttChart.jsx';

const CPU_ALGORITHMS = [
  {
    id: 'fcfs',
    title: 'FCFS',
    badgeText: 'Non-preemptive',
    badgeVariant: 'cyan',
    description: 'Executes processes strictly in order of arrival time.'
  },
  {
    id: 'sjf',
    title: 'SJF (Non-preemptive)',
    badgeText: 'Shortest Burst',
    badgeVariant: 'emerald',
    description: 'Selects the ready process with the smallest total burst time.'
  },
  {
    id: 'srtf',
    title: 'SRTF',
    badgeText: 'Preemptive',
    badgeVariant: 'violet',
    description: 'Preempts the active process whenever a new arrival has a shorter remaining time.'
  },
  {
    id: 'priority-np',
    title: 'Priority (Non-preemptive)',
    badgeText: '1 = Highest',
    badgeVariant: 'amber',
    description: 'Runs the highest-priority ready process to completion without preemption.'
  },
  {
    id: 'priority-p',
    title: 'Priority (Preemptive)',
    badgeText: '1 = Highest',
    badgeVariant: 'rose',
    description: 'Preempts the running process if an arriving process has a higher priority (lower number).'
  },
  {
    id: 'rr',
    title: 'Round Robin (RR)',
    badgeText: 'Time Quantum',
    badgeVariant: 'cyan',
    description: 'Cycles through ready processes in fixed time slices.'
  }
];

const DEFAULT_PROCESSES = [
  { id: 'P1', arrivalTime: 0, burstTime: 5, priority: 2 },
  { id: 'P2', arrivalTime: 1, burstTime: 3, priority: 1 },
  { id: 'P3', arrivalTime: 2, burstTime: 8, priority: 4 },
  { id: 'P4', arrivalTime: 3, burstTime: 6, priority: 3 }
];

function runSelectedCPU(algoId, processes, quantum) {
  switch (algoId) {
    case 'fcfs':
      return runFCFS(processes);
    case 'sjf':
      return runSJF(processes);
    case 'srtf':
      return runSRTF(processes);
    case 'priority-np':
      return runPriorityScheduling(processes, 'non-preemptive');
    case 'priority-p':
      return runPriorityScheduling(processes, 'preemptive');
    case 'rr':
      return runRoundRobin(processes, quantum);
    default:
      return runFCFS(processes);
  }
}

export default function CPUScheduling() {
  const [selectedAlgo, setSelectedAlgo] = useState('fcfs');
  const [processes, setProcesses] = useState(DEFAULT_PROCESSES);
  const [timeQuantum, setTimeQuantum] = useState('2');
  const [result, setResult] = useState(() => runFCFS(DEFAULT_PROCESSES));
  const [error, setError] = useState('');

  const handleFieldChange = (index, field, value) => {
    setProcesses((prev) =>
      prev.map((proc, idx) =>
        idx === index
          ? {
              ...proc,
              [field]: field === 'id' ? value : value
            }
          : proc
      )
    );
  };

  const handleAddRow = () => {
    setProcesses((prev) => [
      ...prev,
      {
        id: `P${prev.length + 1}`,
        arrivalTime: 0,
        burstTime: 4,
        priority: 2
      }
    ]);
  };

  const handleRemoveRow = (index) => {
    if (processes.length <= 1) return;
    setProcesses((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSimulate = (algoOverride = selectedAlgo, procOverride = processes, qOverride = timeQuantum) => {
    setError('');
    try {
      const output = runSelectedCPU(algoOverride, procOverride, qOverride);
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
    setProcesses(DEFAULT_PROCESSES);
    setTimeQuantum('2');
    setError('');
    setResult(runSelectedCPU(selectedAlgo, DEFAULT_PROCESSES, '2'));
  };

  const tableColumns = [
    { key: 'id', label: 'Process', render: (r) => <span className="mono">{r.id}</span> },
    { key: 'arrivalTime', label: 'Arrival', render: (r) => <span className="mono">{r.arrivalTime}</span> },
    { key: 'burstTime', label: 'Burst', render: (r) => <span className="mono">{r.burstTime}</span> },
    { key: 'priority', label: 'Priority', render: (r) => <span className="mono">{r.priority}</span> },
    { key: 'startTime', label: 'Start', render: (r) => <span className="mono">{r.startTime}</span> },
    { key: 'completionTime', label: 'Completion', render: (r) => <span className="mono">{r.completionTime}</span> },
    { key: 'turnaroundTime', label: 'Turnaround', render: (r) => <span className="mono">{r.turnaroundTime}</span> },
    { key: 'waitingTime', label: 'Waiting', render: (r) => <span className="mono">{r.waitingTime}</span> },
    { key: 'responseTime', label: 'Response', render: (r) => <span className="mono">{r.responseTime}</span> }
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">CPU Scheduling</h1>
          <p className="page-description">
            Compare FCFS, SJF, SRTF, Preemptive/Non-preemptive Priority Scheduling (lower number =
            higher priority), and Round Robin.
          </p>
        </div>
      </div>

      <div className="grid-3">
        {CPU_ALGORITHMS.map((algo) => (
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
        title="Process Set & Scheduler Parameters"
        subtitle="Edit process values below and run the simulation."
        onSubmit={() => handleSimulate()}
        onReset={handleReset}
        errorMessage={error}
      >
        {selectedAlgo === 'rr' && (
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="rr-quantum">Time Quantum</label>
              <input
                id="rr-quantum"
                type="number"
                min="1"
                className="form-input"
                value={timeQuantum}
                onChange={(e) => setTimeQuantum(e.target.value)}
              />
            </div>
          </div>
        )}

        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th>Process ID</th>
                <th>Arrival Time</th>
                <th>Burst Time</th>
                <th>Priority (1 = High)</th>
                <th>Remove</th>
              </tr>
            </thead>
            <tbody>
              {processes.map((proc, idx) => (
                <tr key={idx}>
                  <td>
                    <input
                      type="text"
                      className="form-input"
                      value={proc.id}
                      onChange={(e) => handleFieldChange(idx, 'id', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      className="form-input"
                      value={proc.arrivalTime}
                      onChange={(e) => handleFieldChange(idx, 'arrivalTime', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      min="1"
                      className="form-input"
                      value={proc.burstTime}
                      onChange={(e) => handleFieldChange(idx, 'burstTime', e.target.value)}
                    />
                  </td>
                  <td>
                    <input
                      type="number"
                      className="form-input"
                      value={proc.priority}
                      onChange={(e) => handleFieldChange(idx, 'priority', e.target.value)}
                    />
                  </td>
                  <td>
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      disabled={processes.length <= 1}
                      onClick={() => handleRemoveRow(idx)}
                    >
                      ✕
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleAddRow}>
            + Add Process Row
          </button>
        </div>
      </InputForm>

      {result && (
        <>
          <div className="metrics-grid">
            <div className="metric-box">
              <div className="metric-label">Avg Waiting Time</div>
              <div className="metric-value">{result.averages.waitingTime}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Avg Turnaround Time</div>
              <div className="metric-value">{result.averages.turnaroundTime}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Avg Response Time</div>
              <div className="metric-value">{result.averages.responseTime}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">CPU Utilization</div>
              <div className="metric-value">{result.cpuUtilization}%</div>
            </div>
          </div>

          <GanttChart
            segments={result.ganttChart}
            title={`${result.algorithm} — Gantt Chart`}
          />

          <ResultsTable
            title="Process Metrics Breakdown"
            columns={tableColumns}
            rows={result.processes}
          />
        </>
      )}
    </div>
  );
}