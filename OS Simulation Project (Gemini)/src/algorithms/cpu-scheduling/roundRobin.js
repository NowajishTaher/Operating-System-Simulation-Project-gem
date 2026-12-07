import { normalizeProcesses, buildScheduleResult } from './fcfs.js';

export function runRoundRobin(processes, timeQuantum = 2) {
  const quantum = Number(timeQuantum);
  if (!Number.isFinite(quantum) || quantum <= 0) {
    throw new Error('Time quantum must be a positive number greater than 0.');
  }

  const normalized = normalizeProcesses(processes);
  const arrivalsSorted = [...normalized].sort((a, b) => {
    if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
    return a.originalIndex - b.originalIndex;
  });

  const procMap = new Map();
  for (const p of arrivalsSorted) {
    procMap.set(p.originalIndex, {
      ...p,
      remainingTime: p.burstTime,
      startTime: null,
      completionTime: 0,
      inQueue: false
    });
  }

  const readyQueue = [];
  const ganttChart = [];
  let currentTime = arrivalsSorted[0].arrivalTime;

  if (currentTime > 0) {
    ganttChart.push({
      id: 'IDLE',
      label: 'IDLE',
      start: 0,
      end: currentTime,
      isIdle: true
    });
  }

  for (const p of arrivalsSorted) {
    if (p.arrivalTime <= currentTime) {
      const item = procMap.get(p.originalIndex);
      item.inQueue = true;
      readyQueue.push(item);
    }
  }

  let completedCount = 0;
  const totalCount = arrivalsSorted.length;

  while (completedCount < totalCount) {
    if (readyQueue.length === 0) {
      const unarrived = arrivalsSorted
        .map((p) => procMap.get(p.originalIndex))
        .filter((item) => item.remainingTime > 0 && !item.inQueue);

      const nextArrival = Math.min(...unarrived.map((item) => item.arrivalTime));
      ganttChart.push({
        id: 'IDLE',
        label: 'IDLE',
        start: currentTime,
        end: nextArrival,
        isIdle: true
      });
      currentTime = nextArrival;

      for (const p of arrivalsSorted) {
        const item = procMap.get(p.originalIndex);
        if (item.remainingTime > 0 && !item.inQueue && item.arrivalTime <= currentTime) {
          item.inQueue = true;
          readyQueue.push(item);
        }
      }
      continue;
    }

    const current = readyQueue.shift();
    current.inQueue = false;

    if (current.startTime === null) {
      current.startTime = currentTime;
    }

    const execTime = Math.min(current.remainingTime, quantum);
    const startTime = currentTime;
    const endTime = startTime + execTime;

    ganttChart.push({
      id: current.id,
      label: current.id,
      start: startTime,
      end: endTime,
      isIdle: false
    });

    current.remainingTime -= execTime;
    currentTime = endTime;

    // Enqueue newly arrived processes before re-queueing the active process
    for (const p of arrivalsSorted) {
      const item = procMap.get(p.originalIndex);
      if (
        item.originalIndex !== current.originalIndex &&
        item.remainingTime > 0 &&
        !item.inQueue &&
        item.arrivalTime <= currentTime
      ) {
        item.inQueue = true;
        readyQueue.push(item);
      }
    }

    if (current.remainingTime > 0) {
      current.inQueue = true;
      readyQueue.push(current);
    } else {
      current.completionTime = currentTime;
      completedCount += 1;
    }
  }

  const results = Array.from(procMap.values()).map((p) => {
    const turnaroundTime = p.completionTime - p.arrivalTime;
    const waitingTime = turnaroundTime - p.burstTime;
    const responseTime = p.startTime - p.arrivalTime;
    return {
      id: p.id,
      arrivalTime: p.arrivalTime,
      burstTime: p.burstTime,
      priority: p.priority,
      originalIndex: p.originalIndex,
      startTime: p.startTime,
      completionTime: p.completionTime,
      turnaroundTime,
      waitingTime,
      responseTime
    };
  });

  return buildScheduleResult(`Round Robin (q = ${quantum})`, results, ganttChart);
}