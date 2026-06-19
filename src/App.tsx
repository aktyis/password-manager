import React, { useEffect, useState } from 'react';
import Registration from './components/Registration';
import Login from './components/Login';
import Dashboard from './components/Dashboard';
import { AuthProvider, useAuth } from './context/AuthContext';
import { hasVault } from './lib/storage';

function AppContent() {
  const { isLocked } = useAuth();
  const [needsRegistration, setNeedsRegistration] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    hasVault().then(exists => {
      setNeedsRegistration(!exists);
      setIsLoading(false);
    });
  }, []);

  const handleReset = () => {
    if (window.confirm("WARNING: This will permanently delete your encrypted vault and all passwords. Proceed?")) {
        if (window.__TAURI__) {
            // Tauri cleanup not fully implemented in snippet, fallback to clearing localStorage
            localStorage.clear(); 
        } else {
            localStorage.clear();
        }
        window.location.reload();
    }
  };

  if (isLoading) return <div className="min-h-screen bg-gray-50 flex items-center justify-center">Loading...</div>;

  if (isLocked) {
    if (needsRegistration) {
      return <Registration onComplete={() => setNeedsRegistration(false)} />;
    }
    return <Login onReset={handleReset} />;
  }

  return <Dashboard />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
