import { normalizeDiskInputs, buildDiskResult } from './fcfs.js';

export function runCLOOK(requests, headPosition, options = {}) {
  const { requests: reqs, head, minCylinder, maxCylinder, direction } = normalizeDiskInputs(
    requests,
    headPosition,
    options
  );

  const lowerAsc = reqs.filter((r) => r < head).sort((a, b) => a - b);
  const upperAsc = reqs.filter((r) => r >= head).sort((a, b) => a - b);
  const lowerDesc = [...lowerAsc].reverse();
  const upperDesc = [...upperAsc].reverse();

  const sequence =
    direction === 'high' ? [...upperAsc, ...lowerAsc] : [...lowerDesc, ...upperDesc];

  return buildDiskResult(
    'Circular LOOK (C-LOOK)',
    head,
    sequence,
    minCylinder,
    maxCylinder,
    direction
  );
}