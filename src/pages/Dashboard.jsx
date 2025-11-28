import React from 'react';
import { useApp } from '../contexts/AppContext';

const Dashboard = () => {
  const { user, produk, kategori, transaksi, pelanggan } = useApp();

  const stats = [
    { label: 'Total Produk', value: produk.length, icon: '📦', color: 'blue' },
    { label: 'Total Kategori', value: kategori.length, icon: '🏷️', color: 'green' },
    { label: 'Total Transaksi', value: transaksi.length, icon: '💰', color: 'purple' },
    { label: 'Total Pelanggan', value: pelanggan.length, icon: '👥', color: 'orange' }
  ];

  const lowStockProducts = produk.filter(p => p.stock <= p.minStock);

  return (
    <div className="p-6 animate-fade-in">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Dashboard</h1>
        <p className="text-gray-600">Selamat datang kembali, {user?.name}! 👋</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div key={index} className={`bg-gradient-to-r from-${stat.color}-500 to-${stat.color}-600 text-white p-6 rounded-2xl shadow-lg`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-white/80 text-sm">{stat.label}</p>
                <p className="text-3xl font-bold mt-2">{stat.value}</p>
              </div>
              <div className="text-3xl">{stat.icon}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Low Stock Warning */}
      {lowStockProducts.length > 0 && (
        <div className="bg-gradient-to-r from-red-500 to-red-600 text-white p-6 rounded-2xl shadow-lg mb-6">
          <div className="flex items-center space-x-3">
            <span className="text-2xl">⚠️</span>
            <div>
              <h3 className="font-bold text-lg">Peringatan Stok Rendah!</h3>
              <p>{lowStockProducts.length} produk perlu restock</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Data */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Produk Terbaru</h3>
          <div className="space-y-3">
            {produk.slice(0, 5).map((product) => (
              <div key={product.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600">📦</span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{product.name}</p>
                    <p className="text-sm text-gray-500">{product.sku}</p>
                  </div>
                </div>
                <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                  product.stock <= product.minStock ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                }`}>
                  Stok: {product.stock}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg p-6">
          <h3 className="text-xl font-bold text-gray-800 mb-4">Transaksi Terbaru</h3>
          <div className="space-y-3">
            {transaksi.slice(0, 5).map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl">
                <div className="flex items-center space-x-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                    transaction.type === 'sale' ? 'bg-green-100' : 'bg-blue-100'
                  }`}>
                    <span className={transaction.type === 'sale' ? 'text-green-600' : 'text-blue-600'}>
                      {transaction.type === 'sale' ? '💰' : '📥'}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">{transaction.transactionNumber}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(transaction.transactionDate).toLocaleDateString('id-ID')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800">
                    Rp {parseFloat(transaction.totalAmount).toLocaleString('id-ID')}
                  </p>
                  <p className={`text-sm ${
                    transaction.status === 'completed' ? 'text-green-600' : 'text-yellow-600'
                  }`}>
                    {transaction.status === 'completed' ? 'Selesai' : 'Pending'}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;