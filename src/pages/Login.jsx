import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';  // GANTI useAuth dengan useApp

const Login = () => {
  const { login, loading } = useApp();  // GANTI useAuth() dengan useApp()
  const [form, setForm] = useState({
    email: 'admin@example.com',
    password: 'password123'
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await login(form.email, form.password);
    } catch (error) {
      // Error handled in context
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-400 via-purple-500 to-pink-500 flex items-center justify-center p-4">
      <div className="bg-white/80 backdrop-blur-lg rounded-3xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
            📦
          </div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            StockFlow
          </h1>
          <p className="text-gray-600 mt-2">Manajemen Inventori Modern</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <input
              type="email"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Email"
              value={form.email}
              onChange={(e) => setForm({...form, email: e.target.value})}
              required
            />
          </div>

          <div>
            <input
              type="password"
              className="w-full px-4 py-3 rounded-xl border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Password"
              value={form.password}
              onChange={(e) => setForm({...form, password: e.target.value})}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-xl font-semibold disabled:opacity-50"
          >
            {loading ? 'Loading...' : '🚀 Masuk ke Dashboard'}
          </button>
        </form>

        <div className="mt-6 p-4 bg-gray-100 rounded-xl">
          <p className="text-gray-600 text-sm text-center">
            <strong>Demo Account:</strong><br/>
            admin@example.com / password123
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;