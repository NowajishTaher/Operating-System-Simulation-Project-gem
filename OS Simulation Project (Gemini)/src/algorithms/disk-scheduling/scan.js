import { normalizeDiskInputs, buildDiskResult } from './fcfs.js';

export function runSCAN(requests, headPosition, options = {}) {
  const { requests: reqs, head, minCylinder, maxCylinder, direction } = normalizeDiskInputs(
    requests,
    headPosition,
    options
  );

  const lower = reqs.filter((r) => r < head).sort((a, b) => b - a); // Descending toward minCylinder
  const upper = reqs.filter((r) => r >= head).sort((a, b) => a - b); // Ascending toward maxCylinder

  const sequence = [];

  if (direction === 'high') {
    sequence.push(...upper);
    if (sequence[sequence.length - 1] !== maxCylinder) {
      sequence.push(maxCylinder);
    }
    sequence.push(...lower);
  } else {
    sequence.push(...lower);
    if (sequence[sequence.length - 1] !== minCylinder) {
      sequence.push(minCylinder);
    }
    sequence.push(...upper);
  }

  return buildDiskResult(
    'SCAN (Elevator)',
    head,
    sequence,
    minCylinder,
    maxCylinder,
    direction
  );
}