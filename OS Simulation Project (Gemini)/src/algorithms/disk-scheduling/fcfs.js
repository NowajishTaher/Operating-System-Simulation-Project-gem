export function normalizeDiskInputs(requests, headPosition, options = {}) {
  const minCylinder = options.minCylinder !== undefined ? Number(options.minCylinder) : 0;
  const maxCylinder = options.maxCylinder !== undefined ? Number(options.maxCylinder) : 199;
  const direction = options.direction === 'low' ? 'low' : 'high';
  const head = Number(headPosition);

  if (!Number.isInteger(minCylinder) || !Number.isInteger(maxCylinder) || minCylinder < 0 || maxCylinder <= minCylinder) {
    throw new Error('Invalid cylinder range. Ensure Min < Max and both are non-negative integers.');
  }

  if (!Number.isFinite(head) || head < minCylinder || head > maxCylinder) {
    throw new Error(
      `Initial head position must be between ${minCylinder} and ${maxCylinder}.`
    );
  }

  let rawList = [];
  if (Array.isArray(requests)) {
    rawList = requests;
  } else if (typeof requests === 'string') {
    rawList = requests
      .split(/[\s,]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  if (rawList.length === 0) {
    throw new Error('Please enter at least one disk track/cylinder request.');
  }

  const parsedRequests = rawList.map((item) => {
    const cyl = Number(item);
    if (!Number.isFinite(cyl) || !Number.isInteger(cyl) || cyl < minCylinder || cyl > maxCylinder) {
      throw new Error(
        `Cylinder request "${item}" is out of range (${minCylinder}–${maxCylinder}) or not an integer.`
      );
    }
    return cyl;
  });

  return {
    requests: parsedRequests,
    head,
    minCylinder,
    maxCylinder,
    direction
  };
}

export function buildDiskResult(algorithmName, head, sequence, minCylinder, maxCylinder, direction) {
  const moves = [];
  let current = head;
  let totalSeekTime = 0;

  for (const next of sequence) {
    const seekDistance = Math.abs(next - current);
    totalSeekTime += seekDistance;
    moves.push({
      from: current,
      to: next,
      seekDistance
    });
    current = next;
  }

  const fullPath = [head, ...sequence];
  const averageSeekTime =
    moves.length > 0 ? Number((totalSeekTime / moves.length).toFixed(2)) : 0;

  return {
    algorithm: algorithmName,
    initialHead: head,
    minCylinder,
    maxCylinder,
    direction,
    sequence,
    fullPath,
    moves,
    totalSeekTime,
    averageSeekTime
  };
}

export function runDiskFCFS(requests, headPosition, options = {}) {
  const { requests: reqs, head, minCylinder, maxCylinder, direction } = normalizeDiskInputs(
    requests,
    headPosition,
    options
  );

  return buildDiskResult(
    'Disk Scheduling — FCFS',
    head,
    [...reqs],
    minCylinder,
    maxCylinder,
    direction
  );
}