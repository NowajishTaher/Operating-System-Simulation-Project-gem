function parseNonNegativeMatrix(matrix, processCount, resourceCount, label) {
  if (!Array.isArray(matrix) || matrix.length !== processCount) {
    throw new Error(`${label} matrix must have ${processCount} rows (one per process).`);
  }

  return matrix.map((row, pIdx) => {
    if (!Array.isArray(row) || row.length !== resourceCount) {
      throw new Error(`${label} row for P${pIdx} must have ${resourceCount} resource values.`);
    }
    return row.map((val, rIdx) => {
      const num = Number(val);
      if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0) {
        throw new Error(
          `Invalid value at ${label}[P${pIdx}][R${rIdx}]. Must be a non-negative integer.`
        );
      }
      return num;
    });
  });
}

function parseNonNegativeVector(vec, resourceCount, label) {
  if (!Array.isArray(vec) || vec.length !== resourceCount) {
    throw new Error(`${label} vector must have ${resourceCount} resource values.`);
  }
  return vec.map((val, rIdx) => {
    const num = Number(val);
    if (!Number.isFinite(num) || !Number.isInteger(num) || num < 0) {
      throw new Error(`Invalid value at ${label}[R${rIdx}]. Must be a non-negative integer.`);
    }
    return num;
  });
}

export function runBankersSafetyCheck({
  processIds,
  allocation,
  maxDemand,
  available
}) {
  if (!Array.isArray(allocation) || allocation.length === 0) {
    throw new Error('Please provide at least one process in Allocation matrix.');
  }

  const processCount = allocation.length;
  const resourceCount = Array.isArray(available) ? available.length : 0;

  if (resourceCount === 0) {
    throw new Error('Please provide at least one resource type in Available vector.');
  }

  const ids = Array.from({ length: processCount }, (_, i) => {
    const custom = processIds?.[i];
    return custom && String(custom).trim() ? String(custom).trim() : `P${i}`;
  });

  const allocMatrix = parseNonNegativeMatrix(allocation, processCount, resourceCount, 'Allocation');
  const maxMatrix = parseNonNegativeMatrix(maxDemand, processCount, resourceCount, 'Max');
  const availVector = parseNonNegativeVector(available, resourceCount, 'Available');

  const needMatrix = [];
  for (let i = 0; i < processCount; i += 1) {
    const row = [];
    for (let j = 0; j < resourceCount; j += 1) {
      const needVal = maxMatrix[i][j] - allocMatrix[i][j];
      if (needVal < 0) {
        throw new Error(
          `Process ${ids[i]} has Allocation (${allocMatrix[i][j]}) greater than Max (${maxMatrix[i][j]}) for Resource R${j}.`
        );
      }
      row.push(needVal);
    }
    needMatrix.push(row);
  }

  const work = [...availVector];
  const finish = Array(processCount).fill(false);
  const safeSequence = [];
  const executionSteps = [];

  let progressMade = true;
  while (safeSequence.length < processCount && progressMade) {
    progressMade = false;

    for (let i = 0; i < processCount; i += 1) {
      if (finish[i]) continue;

      const canAllocate = needMatrix[i].every((needVal, rIdx) => needVal <= work[rIdx]);
      if (canAllocate) {
        const workBefore = [...work];
        for (let rIdx = 0; rIdx < resourceCount; rIdx += 1) {
          work[rIdx] += allocMatrix[i][rIdx];
        }
        finish[i] = true;
        safeSequence.push(ids[i]);
        executionSteps.push({
          step: executionSteps.length + 1,
          processId: ids[i],
          need: [...needMatrix[i]],
          allocated: [...allocMatrix[i]],
          workBefore,
          workAfter: [...work]
        });
        progressMade = true;
      }
    }
  }

  const isSafe = safeSequence.length === processCount;
  const unfinishedProcesses = ids.filter((_, idx) => !finish[idx]);

  return {
    isSafe,
    safeSequence,
    unfinishedProcesses,
    processIds: ids,
    resourceCount,
    allocation: allocMatrix,
    maxDemand: maxMatrix,
    need: needMatrix,
    initialAvailable: [...availVector],
    finalWork: work,
    executionSteps
  };
}