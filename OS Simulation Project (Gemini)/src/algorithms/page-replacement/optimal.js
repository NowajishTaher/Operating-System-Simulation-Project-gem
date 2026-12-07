import { normalizePageInputs, buildPageResult } from './fifo.js';

export function runOptimal(referenceString, frameCount) {
  const { pages, frameCount: frames } = normalizePageInputs(referenceString, frameCount);
  const currentFrames = Array(frames).fill(null);
  const steps = [];

  pages.forEach((page, stepIndex) => {
    const existingIdx = currentFrames.indexOf(page);

    if (existingIdx !== -1) {
      steps.push({
        step: stepIndex + 1,
        page,
        frames: [...currentFrames],
        hit: true,
        replacedPage: null,
        victimFrameIndex: existingIdx,
        reason: `Page ${page} already present in Frame ${existingIdx + 1} (Hit).`
      });
      return;
    }

    const emptyIdx = currentFrames.indexOf(null);
    if (emptyIdx !== -1) {
      currentFrames[emptyIdx] = page;
      steps.push({
        step: stepIndex + 1,
        page,
        frames: [...currentFrames],
        hit: false,
        replacedPage: null,
        victimFrameIndex: emptyIdx,
        reason: `Page ${page} inserted into empty Frame ${emptyIdx + 1} (Fault).`
      });
      return;
    }

    let victimPage = currentFrames[0];
    let farthestNextUse = -1;

    for (const candidate of currentFrames) {
      let nextUseIndex = Infinity;
      for (let futureIdx = stepIndex + 1; futureIdx < pages.length; futureIdx += 1) {
        if (pages[futureIdx] === candidate) {
          nextUseIndex = futureIdx;
          break;
        }
      }

      if (nextUseIndex === Infinity) {
        victimPage = candidate;
        farthestNextUse = Infinity;
        break;
      }

      if (nextUseIndex > farthestNextUse) {
        farthestNextUse = nextUseIndex;
        victimPage = candidate;
      }
    }

    const victimFrameIndex = currentFrames.indexOf(victimPage);
    currentFrames[victimFrameIndex] = page;

    steps.push({
      step: stepIndex + 1,
      page,
      frames: [...currentFrames],
      hit: false,
      replacedPage: victimPage,
      victimFrameIndex,
      reason:
        farthestNextUse === Infinity
          ? `Page ${victimPage} in Frame ${victimFrameIndex + 1} is never referenced again; replaced with Page ${page} (Fault).`
          : `Page ${victimPage} in Frame ${victimFrameIndex + 1} is used farthest in future (step ${farthestNextUse + 1}); replaced with Page ${page} (Fault).`
    });
  });

  return buildPageResult('Optimal Page Replacement', pages, frames, steps);
}