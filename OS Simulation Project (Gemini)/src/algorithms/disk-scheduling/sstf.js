import { normalizeDiskInputs, buildDiskResult } from './fcfs.js';

export function runSSTF(requests, headPosition, options = {}) {
  const { requests: reqs, head, minCylinder, maxCylinder, direction } = normalizeDiskInputs(
    requests,
    headPosition,
    options
  );

  const remaining = [...reqs];
  const sequence = [];
  let currentHead = head;

  while (remaining.length > 0) {
    let closestIdx = 0;
    let minDistance = Math.abs(remaining[0] - currentHead);

    for (let i = 1; i < remaining.length; i += 1) {
      const dist = Math.abs(remaining[i] - currentHead);
      if (dist < minDistance) {
        minDistance = dist;
        closestIdx = i;
      }
    }

    const [nextCylinder] = remaining.splice(closestIdx, 1);
    sequence.push(nextCylinder);
    currentHead = nextCylinder;
  }

  return buildDiskResult(
    'Shortest Seek Time First (SSTF)',
    head,
    sequence,
    minCylinder,
    maxCylinder,
    direction
  );
}