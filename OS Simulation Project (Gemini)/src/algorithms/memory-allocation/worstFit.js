import { normalizeMemoryInputs, buildAllocationResult } from './firstFit.js';

export function runWorstFit(memoryBlocks, processes) {
  const { blocks, procs } = normalizeMemoryInputs(memoryBlocks, processes);
  const steps = [];

  for (const proc of procs) {
    let worstIndex = -1;
    let largestRemaining = -1;

    for (let i = 0; i < blocks.length; i += 1) {
      if (blocks[i].allocatedProcessId === null && blocks[i].remainingSize >= proc.size) {
        if (blocks[i].remainingSize > largestRemaining) {
          largestRemaining = blocks[i].remainingSize;
          worstIndex = i;
        }
      }
    }

    if (worstIndex !== -1) {
      const targetBlock = blocks[worstIndex];
      const fragmentation = targetBlock.remainingSize - proc.size;
      targetBlock.allocatedProcessId = proc.id;
      targetBlock.allocatedProcessSize = proc.size;
      targetBlock.remainingSize = fragmentation;
      targetBlock.internalFragmentation = fragmentation;

      proc.allocatedBlockId = targetBlock.id;
      proc.allocatedBlockIndex = worstIndex;
      proc.internalFragmentation = fragmentation;
      proc.status = 'Allocated';

      steps.push({
        processId: proc.id,
        processSize: proc.size,
        allocated: true,
        blockId: targetBlock.id,
        fragmentation,
        message: `${proc.id} (${proc.size}) allocated to largest fitting block ${targetBlock.id} (leftover: ${fragmentation}).`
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

  return buildAllocationResult('Worst Fit', blocks, procs, steps);
}