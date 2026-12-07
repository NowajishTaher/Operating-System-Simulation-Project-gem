import React from 'react';

const NAV_ITEMS = [
  { id: 'home', label: 'Overview', accent: '#38bdf8', group: 'Workspace' },
  { id: 'task-manager', label: 'Task Manager Simulation', accent: '#34d399', group: 'Workspace' },
  { id: 'cpu-scheduling', label: 'CPU Scheduling', accent: '#38bdf8', group: 'OS Algorithms' },
  { id: 'memory-allocation', label: 'Memory Allocation', accent: '#818cf8', group: 'OS Algorithms' },
  { id: 'page-replacement', label: 'Page Replacement', accent: '#a78bfa', group: 'OS Algorithms' },
  { id: 'disk-scheduling', label: 'Disk Scheduling', accent: '#fbbf24', group: 'OS Algorithms' },
  { id: 'bankers-algorithm', label: "Banker's Algorithm", accent: '#fb7185', group: 'OS Algorithms' }
];

export default function Sidebar({ activeRoute, onNavigate, isOpen, onClose }) {
  const workspaceItems = NAV_ITEMS.filter((item) => item.group === 'Workspace');
  const algorithmItems = NAV_ITEMS.filter((item) => item.group === 'OS Algorithms');

  const handleSelect = (id) => {
    onNavigate(id);
    if (onClose) onClose();
  };

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? 'open' : ''}`}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className={`sidebar ${isOpen ? 'open' : ''}`} aria-label="Primary Sidebar">
        <div className="sidebar-section">
          <div className="sidebar-label">Workspace</div>
          <div className="sidebar-list">
            {workspaceItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sidebar-link ${activeRoute === item.id ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                <span>{item.label}</span>
                <span
                  className="sidebar-dot"
                  style={{ backgroundColor: item.accent }}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="sidebar-section">
          <div className="sidebar-label">Mandatory Modules</div>
          <div className="sidebar-list">
            {algorithmItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`sidebar-link ${activeRoute === item.id ? 'active' : ''}`}
                onClick={() => handleSelect(item.id)}
              >
                <span>{item.label}</span>
                <span
                  className="sidebar-dot"
                  style={{ backgroundColor: item.accent }}
                />
              </button>
            ))}
          </div>
        </div>
      </aside>
    </>
  );
}