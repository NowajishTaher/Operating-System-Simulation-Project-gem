import React, { useState } from 'react';
import { runFIFO } from '../algorithms/page-replacement/fifo.js';
import { runLRU } from '../algorithms/page-replacement/lru.js';
import { runOptimal } from '../algorithms/page-replacement/optimal.js';
import AlgorithmCard from '../components/AlgorithmCard.jsx';
import InputForm from '../components/InputForm.jsx';
import Visualization from '../components/Visualization.jsx';

const PAGE_ALGORITHMS = [
  {
    id: 'fifo',
    title: 'FIFO',
    badgeText: 'Oldest Loaded',
    badgeVariant: 'cyan',
    description: 'Evicts the page that has been in memory the longest.'
  },
  {
    id: 'lru',
    title: 'LRU',
    badgeText: 'Least Recent',
    badgeVariant: 'emerald',
    description: 'Evicts the page that has not been referenced for the longest time.'
  },
  {
    id: 'optimal',
    title: 'Optimal',
    badgeText: 'Farthest Future',
    badgeVariant: 'violet',
    description: 'Evicts the page that will not be used for the longest period in the future.'
  }
];

const DEFAULT_REF_STRING = '7, 0, 1, 2, 0, 3, 0, 4, 2, 3, 0, 3, 2';
const DEFAULT_FRAMES = '3';

function runPageAlgo(algoId, refString, frames) {
  switch (algoId) {
    case 'lru':
      return runLRU(refString, frames);
    case 'optimal':
      return runOptimal(refString, frames);
    case 'fifo':
    default:
      return runFIFO(refString, frames);
  }
}

export default function PageReplacement() {
  const [selectedAlgo, setSelectedAlgo] = useState('fifo');
  const [refString, setRefString] = useState(DEFAULT_REF_STRING);
  const [frames, setFrames] = useState(DEFAULT_FRAMES);
  const [result, setResult] = useState(() => runFIFO(DEFAULT_REF_STRING, DEFAULT_FRAMES));
  const [error, setError] = useState('');

  const handleSimulate = (algoId = selectedAlgo, refVal = refString, frameVal = frames) => {
    setError('');
    try {
      setResult(runPageAlgo(algoId, refVal, frameVal));
    } catch (err) {
      setError(err.message);
    }
  };

  const handleSelectAlgo = (algoId) => {
    setSelectedAlgo(algoId);
    handleSimulate(algoId);
  };

  const handleReset = () => {
    setRefString(DEFAULT_REF_STRING);
    setFrames(DEFAULT_FRAMES);
    setError('');
    setResult(runPageAlgo(selectedAlgo, DEFAULT_REF_STRING, DEFAULT_FRAMES));
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Page Replacement</h1>
          <p className="page-description">
            Analyze FIFO, LRU, and Optimal page replacement across reference strings and physical
            frame counts.
          </p>
        </div>
      </div>

      <div className="grid-3">
        {PAGE_ALGORITHMS.map((algo) => (
          <AlgorithmCard
            key={algo.id}
            title={algo.title}
            description={algo.description}
            badgeText={algo.badgeText}
            badgeVariant={algo.badgeVariant}
            selected={selectedAlgo === algo.id}
            onSelect={() => handleSelectAlgo(algo.id)}
          />
        ))}
      </div>

      <InputForm
        title="Reference String & Frame Count"
        onSubmit={() => handleSimulate()}
        onReset={handleReset}
        errorMessage={error}
      >
        <div className="form-grid">
          <div className="form-field">
            <label className="form-label" htmlFor="pr-ref">
              Page Reference String (comma or space separated)
            </label>
            <input
              id="pr-ref"
              className="form-input mono"
              value={refString}
              onChange={(e) => setRefString(e.target.value)}
            />
          </div>
          <div className="form-field">
            <label className="form-label" htmlFor="pr-frames">
              Number of Frames
            </label>
            <input
              id="pr-frames"
              type="number"
              min="1"
              className="form-input"
              value={frames}
              onChange={(e) => setFrames(e.target.value)}
            />
          </div>
        </div>
      </InputForm>

      {result && (
        <>
          <div className="metrics-grid">
            <div className="metric-box">
              <div className="metric-label">Total References</div>
              <div className="metric-value">{result.summary.totalRequests}</div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Page Faults</div>
              <div className="metric-value" style={{ color: 'var(--accent-rose)' }}>
                {result.summary.pageFaults}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Page Hits</div>
              <div className="metric-value" style={{ color: 'var(--accent-emerald)' }}>
                {result.summary.pageHits}
              </div>
            </div>
            <div className="metric-box">
              <div className="metric-label">Hit Ratio</div>
              <div className="metric-value">{result.summary.hitRatio}%</div>
            </div>
          </div>

          <Visualization
            title={`${result.algorithm} — Frame Trace`}
            badgeText={`${result.frameCount} Frames`}
            badgeVariant="violet"
          >
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Step</th>
                    <th>Page</th>
                    {Array.from({ length: result.frameCount }, (_, fIdx) => (
                      <th key={fIdx}>Frame {fIdx + 1}</th>
                    ))}
                    <th>Outcome</th>
                    <th>Replaced</th>
                  </tr>
                </thead>
                <tbody>
                  {result.steps.map((step) => (
                    <tr key={step.step}>
                      <td className="mono">{step.step}</td>
                      <td className="mono" style={{ fontWeight: 700 }}>{step.page}</td>
                      {step.frames.map((frameVal, fIdx) => {
                        const isTargetFrame = step.victimFrameIndex === fIdx;
                        return (
                          <td
                            key={fIdx}
                            className="mono"
                            style={{
                              fontWeight: isTargetFrame ? 700 : 400,
                              color: isTargetFrame
                                ? step.hit
                                  ? 'var(--accent-emerald)'
                                  : 'var(--accent-cyan)'
                                : 'var(--text-primary)'
                            }}
                          >
                            {frameVal !== null ? frameVal : '—'}
                          </td>
                        );
                      })}
                      <td>
                        <span className={`badge ${step.hit ? 'badge-emerald' : 'badge-rose'}`}>
                          {step.hit ? 'Hit' : 'Fault'}
                        </span>
                      </td>
                      <td className="mono">
                        {step.replacedPage !== null ? step.replacedPage : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Visualization>
        </>
      )}
    </div>
  );
}