import React from 'react';
import Sidebar from '../common/Sidebar';
import NotificationCenter from '../common/NotificationCenter';

const Layout = ({ children }) => {
  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <NotificationCenter />
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  );
};

export default Layout;