import { normalizePageInputs, buildPageResult } from './fifo.js';

export function runLRU(referenceString, frameCount) {
  const { pages, frameCount: frames } = normalizePageInputs(referenceString, frameCount);
  const currentFrames = Array(frames).fill(null);
  const lastUsedStep = new Map();
  const steps = [];

  pages.forEach((page, stepIndex) => {
    const existingIdx = currentFrames.indexOf(page);

    if (existingIdx !== -1) {
      lastUsedStep.set(page, stepIndex);
      steps.push({
        step: stepIndex + 1,
        page,
        frames: [...currentFrames],
        hit: true,
        replacedPage: null,
        victimFrameIndex: existingIdx,
        reason: `Page ${page} found in Frame ${existingIdx + 1}; recency updated (Hit).`
      });
      return;
    }

    const emptyIdx = currentFrames.indexOf(null);
    if (emptyIdx !== -1) {
      currentFrames[emptyIdx] = page;
      lastUsedStep.set(page, stepIndex);
      steps.push({
        step: stepIndex + 1,
        page,
        frames: [...currentFrames],
        hit: false,
        replacedPage: null,
        victimFrameIndex: emptyIdx,
        reason: `Page ${page} placed in free Frame ${emptyIdx + 1} (Fault).`
      });
      return;
    }

    let lruPage = currentFrames[0];
    let oldestUse = lastUsedStep.get(lruPage) ?? -1;

    for (const candidate of currentFrames) {
      const usedAt = lastUsedStep.get(candidate) ?? -1;
      if (usedAt < oldestUse) {
        oldestUse = usedAt;
        lruPage = candidate;
      }
    }

    const victimFrameIndex = currentFrames.indexOf(lruPage);
    lastUsedStep.delete(lruPage);
    currentFrames[victimFrameIndex] = page;
    lastUsedStep.set(page, stepIndex);

    steps.push({
      step: stepIndex + 1,
      page,
      frames: [...currentFrames],
      hit: false,
      replacedPage: lruPage,
      victimFrameIndex,
      reason: `Evicted least recently used Page ${lruPage} from Frame ${victimFrameIndex + 1} for Page ${page} (Fault).`
    });
  });

  return buildPageResult('Least Recently Used (LRU)', pages, frames, steps);
}