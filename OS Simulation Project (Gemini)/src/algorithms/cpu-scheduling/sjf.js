import { normalizeProcesses, buildScheduleResult } from './fcfs.js';

export function runSJF(processes) {
  const normalized = normalizeProcesses(processes);
  const remaining = [...normalized];
  const completed = [];
  const ganttChart = [];

  let currentTime = 0;

  while (remaining.length > 0) {
    const available = remaining.filter((p) => p.arrivalTime <= currentTime);

    if (available.length === 0) {
      const nextArrival = Math.min(...remaining.map((p) => p.arrivalTime));
      ganttChart.push({
        id: 'IDLE',
        label: 'IDLE',
        start: currentTime,
        end: nextArrival,
        isIdle: true
      });
      currentTime = nextArrival;
      continue;
    }

    available.sort((a, b) => {
      if (a.burstTime !== b.burstTime) return a.burstTime - b.burstTime;
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a.originalIndex - b.originalIndex;
    });

    const selected = available[0];
    const idx = remaining.findIndex((p) => p.originalIndex === selected.originalIndex);
    remaining.splice(idx, 1);

    const startTime = currentTime;
    const completionTime = startTime + selected.burstTime;
    const turnaroundTime = completionTime - selected.arrivalTime;
    const waitingTime = turnaroundTime - selected.burstTime;
    const responseTime = startTime - selected.arrivalTime;

    ganttChart.push({
      id: selected.id,
      label: selected.id,
      start: startTime,
      end: completionTime,
      isIdle: false
    });

    completed.push({
      ...selected,
      startTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime
    });

    currentTime = completionTime;
  }

  return buildScheduleResult('Shortest Job First (SJF – Non-preemptive)', completed, ganttChart);
}