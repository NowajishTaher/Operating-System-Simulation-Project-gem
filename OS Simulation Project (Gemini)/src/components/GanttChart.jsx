import React from 'react';

const PROCESS_COLORS = [
  '#38bdf8',
  '#34d399',
  '#818cf8',
  '#fbbf24',
  '#fb7185',
  '#a78bfa',
  '#2dd4bf',
  '#f472b6'
];

function getBlockColor(id, isIdle, colorIndexMap) {
  if (isIdle || id === 'IDLE') {
    return '#334155';
  }
  if (!colorIndexMap.has(id)) {
    colorIndexMap.set(id, PROCESS_COLORS[colorIndexMap.size % PROCESS_COLORS.length]);
  }
  return colorIndexMap.get(id);
}

export default function GanttChart({ segments = [], title = 'CPU Execution Gantt Chart' }) {
  if (!Array.isArray(segments) || segments.length === 0) {
    return (
      <div className="surface-card">
        <div className="surface-card-header">
          <h3 className="surface-card-title">{title}</h3>
        </div>
        <p className="algo-card-desc">No execution timeline available yet.</p>
      </div>
    );
  }

  const totalDuration = segments[segments.length - 1].end - segments[0].start;
  const colorIndexMap = new Map();

  return (
    <div className="surface-card">
      <div className="surface-card-header">
        <h3 className="surface-card-title">{title}</h3>
        <span className="badge badge-emerald">Total Time: {segments[segments.length - 1].end}</span>
      </div>

      <div className="gantt-track" role="img" aria-label={title}>
        {segments.map((seg, idx) => {
          const duration = Math.max(0, seg.end - seg.start);
          const widthPercent = totalDuration > 0 ? (duration / totalDuration) * 100 : 100 / segments.length;
          const bgColor = getBlockColor(seg.id, seg.isIdle, colorIndexMap);

          return (
            <div
              key={`${seg.id}-${seg.start}-${idx}`}
              className="gantt-block"
              style={{
                flexBasis: `${Math.max(widthPercent, 8)}%`,
                flexGrow: Math.max(duration, 1),
                backgroundColor: bgColor,
                color: seg.isIdle ? '#cbd5e1' : '#06101d'
              }}
              title={`${seg.label}: [${seg.start} → ${seg.end}] (duration ${duration})`}
            >
              <span>{seg.label}</span>
              <span style={{ fontSize: '0.7rem', opacity: 0.85 }}>
                {seg.start}–{seg.end}
              </span>
            </div>
          );
        })}
      </div>

      <div className="gantt-axis">
        <span>t = {segments[0].start}</span>
        {segments.map((seg, idx) => (
          <span key={`tick-${idx}`}>t = {seg.end}</span>
        ))}
      </div>
    </div>
  );
}
