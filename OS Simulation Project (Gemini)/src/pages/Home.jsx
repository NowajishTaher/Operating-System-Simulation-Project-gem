import React from 'react';
import AlgorithmCard from '../components/AlgorithmCard.jsx';

const MODULES = [
  {
    id: 'task-manager',
    title: 'Task Manager Simulation',
    badgeText: 'Interactive',
    badgeVariant: 'emerald',
    description:
      'Add simulated processes, inspect execution states (Ready, Running, Completed), and run any required CPU scheduling algorithm on them.'
  },
  {
    id: 'cpu-scheduling',
    title: 'CPU Scheduling',
    badgeText: '6 Algorithms',
    badgeVariant: 'cyan',
    description:
      'Simulate FCFS, SJF (Non-preemptive), SRTF, Priority Scheduling (Preemptive & Non-preemptive), and Round Robin with Gantt charts.'
  },
  {
    id: 'memory-allocation',
    title: 'Contiguous Memory Allocation',
    badgeText: '3 Algorithms',
    badgeVariant: 'indigo',
    description:
      'Test First Fit, Best Fit, and Worst Fit against memory blocks and process sizes with visual block allocation and fragmentation metrics.'
  },
  {
    id: 'page-replacement',
    title: 'Page Replacement',
    badgeText: '3 Algorithms',
    badgeVariant: 'violet',
    description:
      'Trace FIFO, LRU, and Optimal page replacement across reference strings and frame counts to inspect hits, faults, and frame states.'
  },
  {
    id: 'disk-scheduling',
    title: 'Disk Scheduling',
    badgeText: '6 Algorithms',
    badgeVariant: 'amber',
    description:
      'Compare FCFS, SSTF, SCAN, C-SCAN, LOOK, and C-LOOK with customizable cylinder bounds (default 0–199), direction, and seek path visualization.'
  },
  {
    id: 'bankers-algorithm',
    title: "Banker's Algorithm",
    badgeText: 'Deadlock Avoidance',
    badgeVariant: 'rose',
    description:
      'Compute Need matrices, run safety checks, verify safe sequences, and step through resource availability updates.'
  }
];

export default function Home({ onNavigate }) {
  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Operating System Simulation Project</h1>
          <p className="page-description">
            Client-side interactive simulator covering CPU scheduling, contiguous memory allocation,
            page replacement, disk scheduling, Banker&apos;s deadlock avoidance, and a simulated
            Task Manager.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => onNavigate('cpu-scheduling')}
        >
          Start CPU Simulation
        </button>
      </div>

      <div className="metrics-grid">
        <div className="metric-box">
          <div className="metric-label">Algorithm Categories</div>
          <div className="metric-value">5</div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Mandatory Algorithms</div>
          <div className="metric-value">19</div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Simulated Task Lab</div>
          <div className="metric-value">Included</div>
        </div>
        <div className="metric-box">
          <div className="metric-label">Execution Mode</div>
          <div className="metric-value">Browser JS</div>
        </div>
      </div>

      <div className="grid-3">
        {MODULES.map((mod) => (
          <AlgorithmCard
            key={mod.id}
            title={mod.title}
            description={mod.description}
            badgeText={mod.badgeText}
            badgeVariant={mod.badgeVariant}
            actionLabel="Open Module"
            onSelect={() => onNavigate(mod.id)}
          />
        ))}
      </div>
    </div>
  );
}