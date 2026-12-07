import { normalizeDiskInputs, buildDiskResult } from './fcfs.js';

export function runLOOK(requests, headPosition, options = {}) {
  const { requests: reqs, head, minCylinder, maxCylinder, direction } = normalizeDiskInputs(
    requests,
    headPosition,
    options
  );

  const lowerDesc = reqs.filter((r) => r < head).sort((a, b) => b - a);
  const upperAsc = reqs.filter((r) => r >= head).sort((a, b) => a - b);

  const sequence =
    direction === 'high' ? [...upperAsc, ...lowerDesc] : [...lowerDesc, ...upperAsc];

  return buildDiskResult(
    'LOOK',
    head,
    sequence,
    minCylinder,
    maxCylinder,
    direction
  );
}