import React from 'react';
import { useApp } from '../../contexts/AppContext';

const NotificationCenter = () => {
  const { notifications, setNotifications } = useApp();

  // SAFETY CHECK - tambah ini
  if (!notifications || notifications.length === 0) return null;

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className={`p-4 rounded-lg shadow-lg border-l-4 ${
            notif.tipe === 'success' ? 'bg-green-50 border-green-500 text-green-800' :
            notif.tipe === 'error' ? 'bg-red-50 border-red-500 text-red-800' :
            'bg-blue-50 border-blue-500 text-blue-800'
          }`}
        >
          <div className="flex justify-between items-start">
            <div>
              <p className="font-medium">{notif.pesan}</p>
              <p className="text-xs opacity-70 mt-1">{notif.waktu}</p>
            </div>
            <button
              onClick={() => setNotifications(prev => prev.filter(n => n.id !== notif.id))}
              className="text-gray-500 hover:text-gray-700"
            >
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationCenter;