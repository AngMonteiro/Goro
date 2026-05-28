import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import TaskList from './components/TaskList';
import './styles/global.css';
import './styles/dashboard.css';

function MainApp() {
  const { user, token } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [refreshSignal, setRefreshSignal] = useState(0);

  // Helper to trigger data refetches across components
  const triggerRefresh = () => {
    setRefreshSignal(prev => prev + 1);
  };

  if (!user || !token) {
    return <Login />;
  }

  return (
    <div className="dashboard-layout">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="main-content">
        {activeTab === 'dashboard' ? (
          <Dashboard 
            setActiveTab={setActiveTab} 
            triggerRefresh={triggerRefresh} 
            refreshSignal={refreshSignal} 
          />
        ) : (
          <TaskList 
            triggerRefresh={triggerRefresh} 
            refreshSignal={refreshSignal} 
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return <MainApp />;
}
