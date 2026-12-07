function normalizeProcesses(processes = []) {
  if (!Array.isArray(processes) || processes.length === 0) {
    throw new Error('Please provide at least one process.');
  }

  return processes.map((proc, index) => {
    const id = String(proc.id ?? `P${index + 1}`).trim() || `P${index + 1}`;
    const arrivalTime = Number(proc.arrivalTime);
    const burstTime = Number(proc.burstTime);
    const priority = proc.priority === undefined || proc.priority === '' ? 1 : Number(proc.priority);

    if (!Number.isFinite(arrivalTime) || arrivalTime < 0) {
      throw new Error(`Invalid arrival time for ${id}. Must be a non-negative number.`);
    }
    if (!Number.isFinite(burstTime) || burstTime <= 0) {
      throw new Error(`Invalid burst time for ${id}. Must be greater than 0.`);
    }
    if (!Number.isFinite(priority)) {
      throw new Error(`Invalid priority for ${id}. Must be a valid number.`);
    }

    return {
      id,
      arrivalTime,
      burstTime,
      priority,
      originalIndex: index
    };
  });
}

function buildScheduleResult(algorithmName, processRows, ganttSegments) {
  const count = processRows.length;
  const totalWaiting = processRows.reduce((sum, p) => sum + p.waitingTime, 0);
  const totalTurnaround = processRows.reduce((sum, p) => sum + p.turnaroundTime, 0);
  const totalResponse = processRows.reduce((sum, p) => sum + p.responseTime, 0);
  const totalTime = ganttSegments.length > 0 ? ganttSegments[ganttSegments.length - 1].end : 0;
  const busyTime = ganttSegments
    .filter((seg) => !seg.isIdle)
    .reduce((sum, seg) => sum + (seg.end - seg.start), 0);

  return {
    algorithm: algorithmName,
    processes: processRows.sort((a, b) => a.originalIndex - b.originalIndex),
    ganttChart: ganttSegments,
    totalTime,
    cpuUtilization: totalTime > 0 ? Number(((busyTime / totalTime) * 100).toFixed(2)) : 0,
    averages: {
      waitingTime: Number((totalWaiting / count).toFixed(2)),
      turnaroundTime: Number((totalTurnaround / count).toFixed(2)),
      responseTime: Number((totalResponse / count).toFixed(2))
    }
  };
}

export function runFCFS(processes) {
  const normalized = normalizeProcesses(processes);
  const queue = [...normalized].sort((a, b) => {
    if (a.arrivalTime !== b.arrivalTime) return a.arrivalTime - b.arrivalTime;
    return a.originalIndex - b.originalIndex;
  });

  let currentTime = 0;
  const ganttChart = [];
  const results = [];

  for (const proc of queue) {
    if (currentTime < proc.arrivalTime) {
      ganttChart.push({
        id: 'IDLE',
        label: 'IDLE',
        start: currentTime,
        end: proc.arrivalTime,
        isIdle: true
      });
      currentTime = proc.arrivalTime;
    }

    const startTime = currentTime;
    const endTime = startTime + proc.burstTime;
    const completionTime = endTime;
    const turnaroundTime = completionTime - proc.arrivalTime;
    const waitingTime = turnaroundTime - proc.burstTime;
    const responseTime = startTime - proc.arrivalTime;

    ganttChart.push({
      id: proc.id,
      label: proc.id,
      start: startTime,
      end: endTime,
      isIdle: false
    });

    results.push({
      ...proc,
      startTime,
      completionTime,
      turnaroundTime,
      waitingTime,
      responseTime
    });

    currentTime = endTime;
  }

  return buildScheduleResult('First Come, First Served (FCFS)', results, ganttChart);
}

export { normalizeProcesses, buildScheduleResult };