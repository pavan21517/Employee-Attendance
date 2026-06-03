import { useState } from 'react';
import Sidebar from './Sidebar.jsx';
import Header from './Header.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Layout({ title = 'Dashboard', children }) {
  const { theme } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className={`layout ${theme}`}>
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-content">
        <Header title={title} onMenuToggle={() => setSidebarOpen(s => !s)} />
        <main className="page-body">
          {children}
        </main>
      </div>
    </div>
  );
}
