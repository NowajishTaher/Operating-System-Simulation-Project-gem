import { normalizeMemoryInputs, buildAllocationResult } from './firstFit.js';

export function runBestFit(memoryBlocks, processes) {
  const { blocks, procs } = normalizeMemoryInputs(memoryBlocks, processes);
  const steps = [];

  for (const proc of procs) {
    let bestIndex = -1;
    let smallestWaste = Infinity;

    for (let i = 0; i < blocks.length; i += 1) {
      if (blocks[i].allocatedProcessId === null && blocks[i].remainingSize >= proc.size) {
        const waste = blocks[i].remainingSize - proc.size;
        if (waste < smallestWaste) {
          smallestWaste = waste;
          bestIndex = i;
        }
      }
    }

    if (bestIndex !== -1) {
      const targetBlock = blocks[bestIndex];
      const fragmentation = targetBlock.remainingSize - proc.size;
      targetBlock.allocatedProcessId = proc.id;
      targetBlock.allocatedProcessSize = proc.size;
      targetBlock.remainingSize = fragmentation;
      targetBlock.internalFragmentation = fragmentation;

      proc.allocatedBlockId = targetBlock.id;
      proc.allocatedBlockIndex = bestIndex;
      proc.internalFragmentation = fragmentation;
      proc.status = 'Allocated';

      steps.push({
        processId: proc.id,
        processSize: proc.size,
        allocated: true,
        blockId: targetBlock.id,
        fragmentation,
        message: `${proc.id} (${proc.size}) allocated to best-fit block ${targetBlock.id} (leftover: ${fragmentation}).`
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

  return buildAllocationResult('Best Fit', blocks, procs, steps);
}