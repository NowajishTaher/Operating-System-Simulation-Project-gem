export function normalizeMemoryInputs(memoryBlocks = [], processes = []) {
  if (!Array.isArray(memoryBlocks) || memoryBlocks.length === 0) {
    throw new Error('Please provide at least one memory block.');
  }
  if (!Array.isArray(processes) || processes.length === 0) {
    throw new Error('Please provide at least one process to allocate.');
  }

  const blocks = memoryBlocks.map((blk, index) => {
    const id = String(blk.id ?? `B${index + 1}`).trim() || `B${index + 1}`;
    const size = Number(blk.size);
    if (!Number.isFinite(size) || size <= 0) {
      throw new Error(`Invalid size for memory block ${id}. Must be greater than 0.`);
    }
    return {
      id,
      size,
      initialSize: size,
      remainingSize: size,
      allocatedProcessId: null,
      allocatedProcessSize: 0,
      internalFragmentation: 0,
      index
    };
  });

  const procs = processes.map((proc, index) => {
    const id = String(proc.id ?? `P${index + 1}`).trim() || `P${index + 1}`;
    const size = Number(proc.size);
    if (!Number.isFinite(size) || size <= 0) {
      throw new Error(`Invalid memory request size for process ${id}. Must be greater than 0.`);
    }
    return {
      id,
      size,
      allocatedBlockId: null,
      allocatedBlockIndex: null,
      internalFragmentation: 0,
      status: 'Unallocated',
      index
    };
  });

  return { blocks, procs };
}

export function buildAllocationResult(algorithmName, blocks, procs, steps) {
  const allocatedCount = procs.filter((p) => p.allocatedBlockId !== null).length;
  const totalInternalFragmentation = blocks.reduce(
    (sum, b) => sum + (b.allocatedProcessId !== null ? b.remainingSize : 0),
    0
  );
  const unallocatedProcs = procs.filter((p) => p.allocatedBlockId === null);
  const totalFreeMemory = blocks.reduce((sum, b) => sum + b.remainingSize, 0);
  const maxContiguousFree = blocks.reduce((max, b) => Math.max(max, b.remainingSize), 0);

  // External fragmentation occurs when unallocated processes cannot fit in remaining free space
  // because free memory is split across non-contiguous blocks.
  const canFitAnyUnallocated = unallocatedProcs.some((p) => p.size <= maxContiguousFree);
  const externalFragmentation =
    unallocatedProcs.length > 0 && !canFitAnyUnallocated ? totalFreeMemory : 0;

  return {
    algorithm: algorithmName,
    blocks,
    processes: procs,
    steps,
    summary: {
      totalBlocks: blocks.length,
      totalProcesses: procs.length,
      allocatedCount,
      unallocatedCount: procs.length - allocatedCount,
      totalInternalFragmentation,
      externalFragmentation,
      totalFreeMemory
    }
  };
}

export function runFirstFit(memoryBlocks, processes) {
  const { blocks, procs } = normalizeMemoryInputs(memoryBlocks, processes);
  const steps = [];

  for (const proc of procs) {
    let chosenIndex = -1;

    for (let i = 0; i < blocks.length; i += 1) {
      if (blocks[i].allocatedProcessId === null && blocks[i].remainingSize >= proc.size) {
        chosenIndex = i;
        break;
      }
    }

    if (chosenIndex !== -1) {
      const targetBlock = blocks[chosenIndex];
      const fragmentation = targetBlock.remainingSize - proc.size;
      targetBlock.allocatedProcessId = proc.id;
      targetBlock.allocatedProcessSize = proc.size;
      targetBlock.remainingSize = fragmentation;
      targetBlock.internalFragmentation = fragmentation;

      proc.allocatedBlockId = targetBlock.id;
      proc.allocatedBlockIndex = chosenIndex;
      proc.internalFragmentation = fragmentation;
      proc.status = 'Allocated';

      steps.push({
        processId: proc.id,
        processSize: proc.size,
        allocated: true,
        blockId: targetBlock.id,
        fragmentation,
        message: `${proc.id} (${proc.size}) allocated to first fitting block ${targetBlock.id} (internal frag: ${fragmentation}).`
      });
    } else {
      steps.push({
        processId: proc.id,
        processSize: proc.size,
        allocated: false,
        blockId: null,
        fragmentation: 0,
        message: `${proc.id} (${proc.size}) could not be allocated — no free block large enough.`
      });
    }
  }

  return buildAllocationResult('First Fit', blocks, procs, steps);
}