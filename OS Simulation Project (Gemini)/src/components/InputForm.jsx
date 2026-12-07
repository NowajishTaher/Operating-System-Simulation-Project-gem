import React from 'react';

export default function InputForm({
  title = 'Simulation Parameters',
  subtitle = '',
  children,
  onSubmit,
  onReset,
  submitLabel = 'Run Simulation',
  resetLabel = 'Reset Defaults',
  errorMessage = ''
}) {
  const handleSubmit = (event) => {
    event.preventDefault();
    if (onSubmit) onSubmit(event);
  };

  return (
    <form className="surface-card" onSubmit={handleSubmit}>
      <div className="surface-card-header">
        <div>
          <h3 className="surface-card-title">{title}</h3>
          {subtitle && (
            <p className="algo-card-desc" style={{ marginTop: '4px' }}>
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {errorMessage && (
        <div className="alert-banner alert-error" role="alert" style={{ marginBottom: '16px' }}>
          {errorMessage}
        </div>
      )}

      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {children}
      </div>

      <div className="btn-group" style={{ marginTop: '20px' }}>
        <button type="submit" className="btn btn-primary">
          {submitLabel}
        </button>
        {onReset && (
          <button type="button" className="btn btn-secondary" onClick={onReset}>
            {resetLabel}
          </button>
        )}
      </div>
    </form>
  );
}