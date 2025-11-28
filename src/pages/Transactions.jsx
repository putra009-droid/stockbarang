import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import { formatCurrency } from '../utils/formatters';
import TransactionForm from '../components/transactions/TransactionForm';

const Transactions = () => {
  const { setCurrentPage, transaksi, loading, hapusTransaksi, buatTransaksi, updateTransaksi } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [filters, setFilters] = useState({
    search: '',
    type: 'all',
    status: 'all',
    date: ''
  });

  // FIX: Add safety check
  const safeTransaksi = transaksi || [];

  const filteredTransactions = safeTransaksi.filter(transaction => {
    if (!transaction) return false;
    
    const matchesSearch = transaction.transactionNumber?.toLowerCase().includes(filters.search.toLowerCase());
    const matchesType = filters.type === 'all' || transaction.type === filters.type;
    const matchesStatus = filters.status === 'all' || transaction.status === filters.status;
    const matchesDate = !filters.date ||
      new Date(transaction.transactionDate).toISOString().split('T')[0] === filters.date;

    return matchesSearch && matchesType && matchesStatus && matchesDate;
  });

  // Fungsi handle save transaction
  const handleSaveTransaction = async (transactionData) => {
    try {
      console.log('🟢 Menyimpan transaksi:', transactionData);
      await buatTransaksi(transactionData);
      setShowForm(false);
      alert('Transaksi berhasil dibuat!');
    } catch (error) {
      console.error('🔴 Gagal membuat transaksi:', error);
      console.error('Detail error:', error.response?.data);
      alert('Gagal membuat transaksi: ' + (error.response?.data?.message || 'Cek console untuk detail'));
    }
  };

  // Fungsi untuk update status transaction
  const handleUpdateStatus = async (transactionId, newStatus) => {
    try {
      await updateTransaksi(transactionId, { status: newStatus });
      alert(`Status transaksi berhasil diubah menjadi ${newStatus}`);
    } catch (error) {
      console.error('Gagal update status:', error);
      alert('Gagal update status transaksi');
    }
  };

  // Fungsi untuk lihat detail transaction
  const handleViewDetails = (transaction) => {
    setSelectedTransaction(transaction);
  };

  // Fungsi untuk close modal detail
  const handleCloseDetails = () => {
    setSelectedTransaction(null);
  };

  const handleAddTransaction = () => setShowForm(true);
  const handleCancelForm = () => setShowForm(false);

  if (showForm) {
    return (
      <div className="p-4 animate-fade-in">
        <TransactionForm 
          onSave={handleSaveTransaction} 
          onCancel={handleCancelForm} 
        />
      </div>
    );
  }

  return (
    <div className="p-4 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">💰 Manajemen Transaksi</h1>
          <p className="text-gray-600">Kelola transaksi penjualan dan pembelian</p>
        </div>

        <button
          onClick={handleAddTransaction}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold flex items-center space-x-2 transition-colors"
        >
          <span>➕</span>
          <span>Tambah Transaksi</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari no. transaksi..."
                value={filters.search}
                onChange={(e) => setFilters({...filters, search: e.target.value})}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</span>
            </div>
          </div>

          <div>
            <select
              value={filters.type}
              onChange={(e) => setFilters({...filters, type: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Semua Tipe</option>
              <option value="sale">Penjualan</option>
              <option value="purchase">Pembelian</option>
            </select>
          </div>

          <div>
            <select
              value={filters.status}
              onChange={(e) => setFilters({...filters, status: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Semua Status</option>
              <option value="pending">Pending</option>
              <option value="completed">Selesai</option>
              <option value="cancelled">Dibatalkan</option>
            </select>
          </div>

          <div>
            <input
              type="date"
              value={filters.date}
              onChange={(e) => setFilters({...filters, date: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Transactions Table */}
      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">No. Transaksi</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Tipe</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Pelanggan</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Total</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Tanggal</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-gray-600">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredTransactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="font-mono text-sm font-semibold text-gray-800">
                      {transaction.transactionNumber}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      transaction.type === 'sale'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {transaction.type === 'sale' ? '🛒 Penjualan' : '📥 Pembelian'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {transaction.customer?.name || '-'}
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-bold text-gray-800">
                      {formatCurrency(transaction.totalAmount)}
                    </div>
                  </td>
                  <td className="px-4 py-3 text-sm text-gray-600">
                    {new Date(transaction.transactionDate).toLocaleDateString('id-ID')}
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={transaction.status}
                      onChange={(e) => handleUpdateStatus(transaction.id, e.target.value)}
                      className={`text-xs font-medium rounded-full px-2 py-1 border ${
                        transaction.status === 'completed'
                          ? 'bg-green-100 text-green-800 border-green-200'
                          : transaction.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800 border-yellow-200'
                          : 'bg-red-100 text-red-800 border-red-200'
                      }`}
                    >
                      <option value="pending">⏳ Pending</option>
                      <option value="completed">✅ Selesai</option>
                      <option value="cancelled">❌ Dibatalkan</option>
                    </select>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => handleViewDetails(transaction)}
                        className="text-blue-600 hover:text-blue-700 text-sm"
                      >
                        👁️ Lihat
                      </button>
                      <button
                        onClick={() => hapusTransaksi(transaction.id, transaction.transactionNumber)}
                        className="text-red-600 hover:text-red-700 text-sm"
                      >
                        🗑️ Hapus
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredTransactions.length === 0 && !loading && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4 text-gray-300">💰</div>
            <h3 className="text-lg font-semibold text-gray-600 mb-2">Belum ada transaksi</h3>
            <p className="text-gray-500 mb-4">Mulai dengan membuat transaksi pertama</p>
            <button
              onClick={handleAddTransaction}
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold"
            >
              + Buat Transaksi Pertama
            </button>
          </div>
        )}

        {loading && (
          <div className="flex justify-center items-center h-32">
            <div className="text-gray-600">Memuat data transaksi...</div>
          </div>
        )}
      </div>

      {/* Modal Detail Transaction */}
      {selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-xl font-bold text-gray-800">Detail Transaksi</h2>
                <button
                  onClick={handleCloseDetails}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-medium text-gray-600">No. Transaksi</label>
                  <p className="font-mono font-semibold">{selectedTransaction.transactionNumber}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Tanggal</label>
                  <p>{new Date(selectedTransaction.transactionDate).toLocaleDateString('id-ID')}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Tipe</label>
                  <p>{selectedTransaction.type === 'sale' ? 'Penjualan' : 'Pembelian'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Status</label>
                  <p>{selectedTransaction.status}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Pelanggan</label>
                  <p>{selectedTransaction.customer?.name || '-'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-600">Total</label>
                  <p className="font-bold text-lg">{formatCurrency(selectedTransaction.totalAmount)}</p>
                </div>
              </div>

              {/* Items */}
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3">Items</h3>
                <div className="space-y-2">
                  {selectedTransaction.items?.map((item, index) => (
                    <div key={index} className="flex justify-between items-center p-3 bg-gray-50 rounded">
                      <div>
                        <p className="font-medium">{item.product?.name}</p>
                        <p className="text-sm text-gray-600">Qty: {item.quantity} × {formatCurrency(item.price)}</p>
                      </div>
                      <p className="font-semibold">{formatCurrency(item.subtotal)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={handleCloseDetails}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Transactions;