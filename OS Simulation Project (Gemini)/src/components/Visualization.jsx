import React from 'react';

export default function Visualization({
  title = 'Algorithm Visualization',
  badgeText = '',
  badgeVariant = 'violet',
  children,
  emptyText = 'Run a simulation to view visual output.'
}) {
  return (
    <div className="surface-card">
      <div className="surface-card-header">
        <h3 className="surface-card-title">{title}</h3>
        {badgeText && <span className={`badge badge-${badgeVariant}`}>{badgeText}</span>}
      </div>

      {children ? children : <p className="algo-card-desc">{emptyText}</p>}
    </div>
  );
}