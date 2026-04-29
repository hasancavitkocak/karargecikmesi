import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Records from './components/Records';
import Reports from './components/Reports';
import Flowchart from './components/Flowchart';
import Settings from './components/Settings';
import './App.css';

function AppContent() {
  const { activeMenu } = useApp();
  const pages: Record<string, React.ReactNode> = {
    dashboard: <Dashboard />,
    records: <Records />,
    reports: <Reports />,
    flowchart: <Flowchart />,
    settings: <Settings />,
  };
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content">
        {pages[activeMenu] || <Dashboard />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
