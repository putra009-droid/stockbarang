import React from 'react';
import { useApp } from '../../contexts/AppContext';
import { NAV_ITEMS } from '../../utils/constants';

const Sidebar = () => {
  const { currentPage, setCurrentPage, sidebarOpen, setSidebarOpen, user, logout } = useApp();

  return (
    <div className={`bg-gray-900 text-white h-screen p-6 transition-all duration-300 ${sidebarOpen ? 'w-64' : 'w-20'}`}>
      
      {/* Toggle Button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="absolute -right-3 top-6 bg-gray-800 hover:bg-gray-700 text-white p-2 rounded-full"
      >
        {sidebarOpen ? '◀' : '▶'}
      </button>

      {/* Logo */}
      <div className="flex items-center space-x-3 mb-8">
        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
          📦
        </div>
        {sidebarOpen && (
          <div>
            <h1 className="text-xl font-bold">Stock Barang</h1>
            <p className="text-gray-400 text-sm">v1.0</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="space-y-2">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.id}
            onClick={() => setCurrentPage(item.id)}
            className={`w-full flex items-center space-x-3 p-3 rounded-xl transition-all ${
              currentPage === item.id 
                ? 'bg-blue-500 text-white' 
                : 'hover:bg-gray-800'
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            {sidebarOpen && <span>{item.label}</span>}
          </button>
        ))}
      </nav>

      {/* User Info & Logout */}
      <div className="absolute bottom-6 left-6 right-6">
        {sidebarOpen && user && (
          <div className="bg-gray-800 p-3 rounded-xl mb-4">
            <p className="font-semibold text-sm">{user.name}</p>
            <p className="text-gray-400 text-xs">{user.email}</p>
            <p className="text-blue-400 text-xs font-medium">{user.role}</p>
          </div>
        )}
        <button
          onClick={logout}
          className="w-full flex items-center space-x-3 p-3 bg-red-500 hover:bg-red-600 rounded-xl"
        >
          <span>🚪</span>
          {sidebarOpen && <span>Logout</span>}
        </button>
      </div>
    </div>
  );
};

export default Sidebar;