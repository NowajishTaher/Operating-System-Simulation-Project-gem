import React from 'react';

export default function Navbar({
  activeRoute,
  onNavigate,
  isSidebarOpen,
  onToggleSidebar
}) {
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          aria-label="Toggle navigation menu"
          aria-expanded={isSidebarOpen}
          onClick={onToggleSidebar}
        >
          {isSidebarOpen ? '✕' : '☰'}
        </button>

        <button
          type="button"
          className="brand-mark"
          onClick={() => onNavigate('home')}
        >
          <span className="brand-badge">OS</span>
          <span className="brand-title">OS Simulation Studio</span>
        </button>

        <span className="brand-subtitle">Interactive Kernel Lab</span>
      </div>

      <div className="navbar-right">
        <button
          type="button"
          className={`btn btn-sm ${activeRoute === 'task-manager' ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => onNavigate('task-manager')}
        >
          Task Manager
        </button>
      </div>
    </header>
  );
}