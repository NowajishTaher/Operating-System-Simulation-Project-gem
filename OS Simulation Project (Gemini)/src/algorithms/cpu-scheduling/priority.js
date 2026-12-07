import { normalizeProcesses, buildScheduleResult } from './fcfs.js';

// Lower priority number indicates higher priority (e.g., 1 runs before 2).
function comparePriority(a, b) {
  if (a.priority !== b.priority) return a.priority - b.priority;
  if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
  return a.originalIndex - b.originalIndex;
}

export function runPriorityNonPreemptive(processes) {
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

    available.sort(comparePriority);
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

  return buildScheduleResult(
    'Priority Scheduling (Non-preemptive)',
    completed,
    ganttChart
  );
}

export function runPriorityPreemptive(processes) {
  const normalized = normalizeProcesses(processes);
  const state = normalized.map((p) => ({
    ...p,
    remainingTime: p.burstTime,
    startTime: null,
    completionTime: 0
  }));

  let currentTime = 0;
  let completedCount = 0;
  const rawSegments = [];

  while (completedCount < state.length) {
    const ready = state.filter((p) => p.arrivalTime <= currentTime && p.remainingTime > 0);

    if (ready.length === 0) {
      const nextArrival = Math.min(
        ...state.filter((p) => p.remainingTime > 0).map((p) => p.arrivalTime)
      );
      rawSegments.push({
        id: 'IDLE',
        label: 'IDLE',
        start: currentTime,
        end: nextArrival,
        isIdle: true
      });
      currentTime = nextArrival;
      continue;
    }

    ready.sort(comparePriority);
    const current = ready[0];

    if (current.startTime === null) {
      current.startTime = currentTime;
    }

    const futureArrivals = state
      .filter((p) => p.remainingTime > 0 && p.arrivalTime > currentTime)
      .map((p) => p.arrivalTime);
    const nextEventTime = futureArrivals.length > 0 ? Math.min(...futureArrivals) : Infinity;
    const stepDuration = Math.min(current.remainingTime, nextEventTime - currentTime);

    const endTime = currentTime + stepDuration;
    rawSegments.push({
      id: current.id,
      label: current.id,
      start: currentTime,
      end: endTime,
      isIdle: false
    });

    current.remainingTime -= stepDuration;
    currentTime = endTime;

    if (current.remainingTime === 0) {
      current.completionTime = currentTime;
      completedCount += 1;
    }
  }

  const ganttChart = [];
  for (const seg of rawSegments) {
    const prev = ganttChart[ganttChart.length - 1];
    if (prev && prev.id === seg.id && prev.end === seg.start) {
      prev.end = seg.end;
    } else {
      ganttChart.push({ ...seg });
    }
  }

  const results = state.map((p) => {
    const turnaroundTime = p.completionTime - p.arrivalTime;
    const waitingTime = turnaroundTime - p.burstTime;
    const responseTime = p.startTime - p.arrivalTime;
    return {
      ...p,
      turnaroundTime,
      waitingTime,
      responseTime
    };
  });

  return buildScheduleResult('Priority Scheduling (Preemptive)', results, ganttChart);
}

export function runPriorityScheduling(processes, mode = 'non-preemptive') {
  if (mode === 'preemptive') {
    return runPriorityPreemptive(processes);
  }
  return runPriorityNonPreemptive(processes);
}