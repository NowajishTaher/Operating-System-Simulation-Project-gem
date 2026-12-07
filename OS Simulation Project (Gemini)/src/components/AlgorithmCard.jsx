import React from 'react';

export default function AlgorithmCard({
  title,
  description,
  badgeText,
  badgeVariant = 'cyan',
  selected = false,
  onSelect,
  actionLabel = 'Select Algorithm'
}) {
  return (
    <div className={`algo-card ${selected ? 'selected' : ''}`}>
      <div>
        <div className="algo-card-top">
          <h3 className="algo-card-title">{title}</h3>
          {badgeText && (
            <span className={`badge badge-${badgeVariant}`}>{badgeText}</span>
          )}
        </div>
        <p className="algo-card-desc" style={{ marginTop: '8px' }}>
          {description}
        </p>
      </div>

      {onSelect && (
        <div>
          <button
            type="button"
            className={`btn btn-sm ${selected ? 'btn-primary' : 'btn-secondary'}`}
            onClick={onSelect}
          >
            {selected ? 'Active' : actionLabel}
          </button>
        </div>
      )}
    </div>
  );
}