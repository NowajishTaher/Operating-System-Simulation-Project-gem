export function normalizePageInputs(referenceString, frameCount) {
  const frames = Number(frameCount);
  if (!Number.isInteger(frames) || frames <= 0) {
    throw new Error('Number of page frames must be a positive integer (at least 1).');
  }

  let pages = [];
  if (Array.isArray(referenceString)) {
    pages = referenceString;
  } else if (typeof referenceString === 'string') {
    pages = referenceString
      .split(/[\s,]+/)
      .map((item) => item.trim())
      .filter((item) => item.length > 0);
  }

  if (pages.length === 0) {
    throw new Error('Please enter a non-empty page reference string.');
  }

  const parsedPages = pages.map((p) => {
    const num = Number(p);
    if (!Number.isInteger(num) || num < 0) {
      throw new Error(`Invalid page number "${p}". Please use non-negative integers.`);
    }
    return num;
  });

  return { pages: parsedPages, frameCount: frames };
}

export function buildPageResult(algorithmName, pages, frameCount, steps) {
  const pageFaults = steps.filter((s) => !s.hit).length;
  const pageHits = steps.filter((s) => s.hit).length;
  const totalRequests = pages.length;

  return {
    algorithm: algorithmName,
    referenceString: pages,
    frameCount,
    steps,
    summary: {
      totalRequests,
      pageFaults,
      pageHits,
      hitRatio: Number(((pageHits / totalRequests) * 100).toFixed(2)),
      faultRatio: Number(((pageFaults / totalRequests) * 100).toFixed(2))
    }
  };
}

export function runFIFO(referenceString, frameCount) {
  const { pages, frameCount: frames } = normalizePageInputs(referenceString, frameCount);
  const currentFrames = Array(frames).fill(null);
  const fifoQueue = [];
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
        reason: `Page ${page} is already in Frame ${existingIdx + 1} (Hit).`
      });
      return;
    }

    const emptyIdx = currentFrames.indexOf(null);
    if (emptyIdx !== -1) {
      currentFrames[emptyIdx] = page;
      fifoQueue.push(page);
      steps.push({
        step: stepIndex + 1,
        page,
        frames: [...currentFrames],
        hit: false,
        replacedPage: null,
        victimFrameIndex: emptyIdx,
        reason: `Page ${page} loaded into empty Frame ${emptyIdx + 1} (Fault).`
      });
      return;
    }

    const victimPage = fifoQueue.shift();
    const victimFrameIndex = currentFrames.indexOf(victimPage);
    currentFrames[victimFrameIndex] = page;
    fifoQueue.push(page);

    steps.push({
      step: stepIndex + 1,
      page,
      frames: [...currentFrames],
      hit: false,
      replacedPage: victimPage,
      victimFrameIndex,
      reason: `Replaced oldest loaded page ${victimPage} in Frame ${victimFrameIndex + 1} with Page ${page} (Fault).`
    });
  });

  return buildPageResult('First-In, First-Out (FIFO)', pages, frames, steps);
}