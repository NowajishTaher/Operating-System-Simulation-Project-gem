import React, { useState } from 'react';
import { runFCFS } from '../algorithms/cpu-scheduling/fcfs.js';
import { runSJF } from '../algorithms/cpu-scheduling/sjf.js';
import { runSRTF } from '../algorithms/cpu-scheduling/srtf.js';
import { runPriorityScheduling } from '../algorithms/cpu-scheduling/priority.js';
import { runRoundRobin } from '../algorithms/cpu-scheduling/roundRobin.js';
import TaskManagerTable from '../components/TaskManagerTable.jsx';
import GanttChart from '../components/GanttChart.jsx';
import Visualization from '../components/Visualization.jsx';

const INITIAL_PROCESSES = [
  { id: 'P1', arrivalTime: 0, burstTime: 6, priority: 2, status: 'Ready' },
  { id: 'P2', arrivalTime: 1, burstTime: 4, priority: 1, status: 'Ready' },
  { id: 'P3', arrivalTime: 2, burstTime: 2, priority: 3, status: 'Ready' },
  { id: 'P4', arrivalTime: 4, burstTime: 5, priority: 2, status: 'Ready' }
];

function executeCPUAlgorithm(algorithmKey, processes, priorityMode, quantum) {
  switch (algorithmKey) {
    case 'fcfs':
      return runFCFS(processes);
    case 'sjf':
      return runSJF(processes);
    case 'srtf':
      return runSRTF(processes);
    case 'priority':
      return runPriorityScheduling(processes, priorityMode);
    case 'rr':
      return runRoundRobin(processes, quantum);
    default:
      return runFCFS(processes);
  }
}

export default function TaskManager() {
  const [processes, setProcesses] = useState(INITIAL_PROCESSES);
  const [pid, setPid] = useState('P5');
  const [arrivalTime, setArrivalTime] = useState('0');
  const [burstTime, setBurstTime] = useState('3');
  const [priority, setPriority] = useState('1');
  const [algorithm, setAlgorithm] = useState('fcfs');
  const [priorityMode, setPriorityMode] = useState('non-preemptive');
  const [quantum, setQuantum] = useState('2');
  const [scheduleResult, setScheduleResult] = useState(null);
  const [activeStepIndex, setActiveStepIndex] = useState(null);
  const [error, setError] = useState('');

  const handleAddProcess = (e) => {
    e.preventDefault();
    setError('');

    const cleanId = pid.trim() || `P${processes.length + 1}`;
    const arr = Number(arrivalTime);
    const burst = Number(burstTime);
    const prio = Number(priority);

    if (!Number.isFinite(arr) || arr < 0) {
      setError('Arrival time must be a non-negative number.');
      return;
    }
    if (!Number.isFinite(burst) || burst <= 0) {
      setError('Burst time must be greater than 0.');
      return;
    }
    if (!Number.isFinite(prio)) {
      setError('Priority must be a valid number.');
      return;
    }

    setProcesses((prev) => [
      ...prev,
      {
        id: cleanId,
        arrivalTime: arr,
        burstTime: burst,
        priority: prio,
        status: 'Ready'
      }
    ]);
    setPid(`P${processes.length + 2}`);
    setScheduleResult(null);
    setActiveStepIndex(null);
  };

  const handleRemoveProcess = (idxToRemove) => {
    setProcesses((prev) => prev.filter((_, idx) => idx !== idxToRemove));
    setScheduleResult(null);
    setActiveStepIndex(null);
  };

  const handleRunSchedule = () => {
    setError('');
    try {
      const res = executeCPUAlgorithm(algorithm, processes, priorityMode, quantum);
      setScheduleResult(res);
      setActiveStepIndex(null);

      const completedMap = new Map(res.processes.map((p) => [p.id, p]));
      setProcesses((prev) =>
        prev.map((p) => {
          const metrics = completedMap.get(p.id);
          return metrics
            ? {
                ...p,
                status: 'Completed',
                startTime: metrics.startTime,
                completionTime: metrics.completionTime,
                turnaroundTime: metrics.turnaroundTime,
                waitingTime: metrics.waitingTime
              }
            : p;
        })
      );
    } catch (err) {
      setError(err.message || 'Unable to run CPU scheduling simulation.');
    }
  };

  const handleStepInspect = (segmentIdx) => {
    if (!scheduleResult) return;
    setActiveStepIndex(segmentIdx);
    const segment = scheduleResult.ganttChart[segmentIdx];
    const completedMap = new Map(scheduleResult.processes.map((p) => [p.id, p]));

    setProcesses((prev) =>
      prev.map((p) => {
        const metrics = completedMap.get(p.id);
        let status = 'Ready';
        if (!segment.isIdle && segment.id === p.id) {
          status = 'Running';
        } else if (metrics && segment.end >= metrics.completionTime) {
          status = 'Completed';
        } else if (segment.end >= p.arrivalTime) {
          status = 'Ready';
        }
        return {
          ...p,
          status,
          startTime: metrics?.startTime,
          completionTime: metrics?.completionTime,
          turnaroundTime: metrics?.turnaroundTime,
          waitingTime: metrics?.waitingTime
        };
      })
    );
  };

  const handleReset = () => {
    setProcesses(INITIAL_PROCESSES);
    setPid('P5');
    setArrivalTime('0');
    setBurstTime('3');
    setPriority('1');
    setScheduleResult(null);
    setActiveStepIndex(null);
    setError('');
  };

  const currentSegment =
    scheduleResult && activeStepIndex !== null
      ? scheduleResult.ganttChart[activeStepIndex]
      : null;

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Task Manager Simulation</h1>
          <p className="page-description">
            Simulated process table and execution dispatcher powered directly by the project&apos;s
            CPU scheduling algorithms. Lower priority numbers indicate higher priority.
          </p>
        </div>
        <div className="btn-group">
          <button type="button" className="btn btn-primary" onClick={handleRunSchedule}>
            Run Selected Scheduler
          </button>
          <button type="button" className="btn btn-secondary" onClick={handleReset}>
            Reset Queue
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="grid-2">
        <div className="surface-card">
          <div className="surface-card-header">
            <h3 className="surface-card-title">Add Simulated Process</h3>
          </div>
          <form onSubmit={handleAddProcess}>
            <div className="form-grid">
              <div className="form-field">
                <label className="form-label" htmlFor="tm-pid">Process ID</label>
                <input
                  id="tm-pid"
                  className="form-input"
                  value={pid}
                  onChange={(e) => setPid(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="tm-arrival">Arrival Time</label>
                <input
                  id="tm-arrival"
                  type="number"
                  min="0"
                  className="form-input"
                  value={arrivalTime}
                  onChange={(e) => setArrivalTime(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="tm-burst">Burst Time</label>
                <input
                  id="tm-burst"
                  type="number"
                  min="1"
                  className="form-input"
                  value={burstTime}
                  onChange={(e) => setBurstTime(e.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="form-label" htmlFor="tm-priority">Priority (1 = Highest)</label>
                <input
                  id="tm-priority"
                  type="number"
                  className="form-input"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                />
              </div>
            </div>
            <div className="btn-group" style={{ marginTop: '14px' }}>
              <button type="submit" className="btn btn-secondary btn-sm">
                + Add Process
              </button>
            </div>
          </form>
        </div>

        <div className="surface-card">
          <div className="surface-card-header">
            <h3 className="surface-card-title">CPU Scheduling Algorithm</h3>
          </div>
          <div className="form-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="tm-algo">Algorithm</label>
              <select
                id="tm-algo"
                className="form-select"
                value={algorithm}
                onChange={(e) => {
                  setAlgorithm(e.target.value);
                  setScheduleResult(null);
                  setActiveStepIndex(null);
                }}
              >
                <option value="fcfs">First Come, First Served (FCFS)</option>
                <option value="sjf">Shortest Job First (SJF – Non-preemptive)</option>
                <option value="srtf">Shortest Remaining Time First (SRTF)</option>
                <option value="priority">Priority Scheduling</option>
                <option value="rr">Round Robin (RR)</option>
              </select>
            </div>

            {algorithm === 'priority' && (
              <div className="form-field">
                <label className="form-label" htmlFor="tm-prio-mode">Preemption Mode</label>
                <select
                  id="tm-prio-mode"
                  className="form-select"
                  value={priorityMode}
                  onChange={(e) => setPriorityMode(e.target.value)}
                >
                  <option value="non-preemptive">Non-preemptive</option>
                  <option value="preemptive">Preemptive</option>
                </select>
              </div>
            )}

            {algorithm === 'rr' && (
              <div className="form-field">
                <label className="form-label" htmlFor="tm-quantum">Time Quantum</label>
                <input
                  id="tm-quantum"
                  type="number"
                  min="1"
                  className="form-input"
                  value={quantum}
                  onChange={(e) => setQuantum(e.target.value)}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      <TaskManagerTable
        processes={processes}
        onRemoveProcess={handleRemoveProcess}
        showPriority={true}
      />

      {scheduleResult && (
        <>
          <div className="metrics-grid">
            <div className="metric-box">
              <div className="metric-label">Algorithm</div>
              <div className="metric-value" style={{ fontSize: '0.98rem' }}>
                {scheduleResult.algorithm}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Avg Waiting Time</div>
              <div className="metric-value">{scheduleResult.averages.waitingTime}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Avg Turnaround Time</div>
              <div className="metric-value">{scheduleResult.averages.turnaroundTime}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">CPU Utilization</div>
              <div className="metric-value">{scheduleResult.cpuUtilization}%</div>
            </div>
          </div>

          <GanttChart
            segments={scheduleResult.ganttChart}
            title="Task Execution Timeline"
          />

          <Visualization
            title="Timeline Step Inspector"
            badgeText={
              currentSegment
                ? `Slice ${activeStepIndex + 1}/${scheduleResult.ganttChart.length}`
                : 'Click a slice'
            }
            badgeVariant="emerald"
          >
            <div className="btn-group" style={{ marginBottom: '12px' }}>
              {scheduleResult.ganttChart.map((seg, idx) => (
                <button
                  key={`${seg.id}-${seg.start}-${idx}`}
                  type="button"
                  className={`btn btn-sm ${activeStepIndex === idx ? 'btn-primary' : 'btn-secondary'}`}
                  onClick={() => handleStepInspect(idx)}
                >
                  {seg.label} ({seg.start}–{seg.end})
                </button>
              ))}
            </div>
            <p className="algo-card-desc">
              {currentSegment
                ? currentSegment.isIdle
                  ? `CPU idle from t = ${currentSegment.start} to t = ${currentSegment.end}.`
                  : `Process ${currentSegment.label} running from t = ${currentSegment.start} to t = ${currentSegment.end}.`
                : 'Select an execution slice above to highlight which process is Running at that interval.'}
            </p>
          </Visualization>
        </>
      )}
    </div>
  );
}