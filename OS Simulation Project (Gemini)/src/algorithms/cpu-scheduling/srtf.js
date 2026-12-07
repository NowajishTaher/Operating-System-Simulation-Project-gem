import { normalizeProcesses, buildScheduleResult } from './fcfs.js';

export function runSRTF(processes) {
  const normalized = normalizeProcesses(processes);
  const totalBurst = normalized.reduce((sum, p) => sum + p.burstTime, 0);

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

    ready.sort((a, b) => {
      if (a.remainingTime !== b.remainingTime) return a.remainingTime - b.remainingTime;
      if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
      return a.originalIndex - b.originalIndex;
    });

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

    if (currentTime > totalBurst + Math.max(...normalized.map((p) => p.arrivalTime))) {
      throw new Error('SRTF simulation exceeded expected time bounds.');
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

  return buildScheduleResult('Shortest Remaining Time First (SRTF)', results, ganttChart);
}