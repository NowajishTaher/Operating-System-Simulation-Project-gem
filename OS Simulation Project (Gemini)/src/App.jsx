import React, { useState } from 'react';
import Navbar from './components/Navbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Home from './pages/Home.jsx';
import TaskManager from './pages/TaskManager.jsx';
import CPUScheduling from './pages/CPUScheduling.jsx';
import MemoryAllocation from './pages/MemoryAllocation.jsx';
import PageReplacement from './pages/PageReplacement.jsx';
import DiskScheduling from './pages/DiskScheduling.jsx';
import BankersAlgorithm from './pages/BankersAlgorithm.jsx';

export default function App() {
  const [activeRoute, setActiveRoute] = useState('home');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const renderPage = () => {
    switch (activeRoute) {
      case 'task-manager':
        return <TaskManager />;
      case 'cpu-scheduling':
        return <CPUScheduling />;
      case 'memory-allocation':
        return <MemoryAllocation />;
      case 'page-replacement':
        return <PageReplacement />;
      case 'disk-scheduling':
        return <DiskScheduling />;
      case 'bankers-algorithm':
        return <BankersAlgorithm />;
      case 'home':
      default:
        return <Home onNavigate={setActiveRoute} />;
    }
  };

  return (
    <div className="app-shell">
      <Navbar
        activeRoute={activeRoute}
        onNavigate={setActiveRoute}
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((prev) => !prev)}
      />

      <div className="app-body">
        <Sidebar
          activeRoute={activeRoute}
          onNavigate={setActiveRoute}
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />

        <main className="main-content">{renderPage()}</main>
      </div>
    </div>
  );
}