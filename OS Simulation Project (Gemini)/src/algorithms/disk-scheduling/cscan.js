import { normalizeDiskInputs, buildDiskResult } from './fcfs.js';

export function runCSCAN(requests, headPosition, options = {}) {
  const { requests: reqs, head, minCylinder, maxCylinder, direction } = normalizeDiskInputs(
    requests,
    headPosition,
    options
  );

  const lowerAsc = reqs.filter((r) => r < head).sort((a, b) => a - b);
  const upperAsc = reqs.filter((r) => r >= head).sort((a, b) => a - b);
  const lowerDesc = [...lowerAsc].reverse();
  const upperDesc = [...upperAsc].reverse();

  const sequence = [];

  if (direction === 'high') {
    sequence.push(...upperAsc);
    if (sequence[sequence.length - 1] !== maxCylinder) {
      sequence.push(maxCylinder);
    }
    if (lowerAsc.length > 0) {
      sequence.push(minCylinder);
      sequence.push(...lowerAsc);
    }
  } else {
    sequence.push(...lowerDesc);
    if (sequence[sequence.length - 1] !== minCylinder) {
      sequence.push(minCylinder);
    }
    if (upperDesc.length > 0) {
      sequence.push(maxCylinder);
      sequence.push(...upperDesc);
    }
  }

  return buildDiskResult(
    'Circular SCAN (C-SCAN)',
    head,
    sequence,
    minCylinder,
    maxCylinder,
    direction
  );
}