import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import CustomerForm from '../components/customers/CustomerForm';

const Customers = () => {
  const { setCurrentPage, pelanggan, loading, tambahPelanggan, updatePelanggan, hapusPelanggan } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [customerType, setCustomerType] = useState('all');
  const [editingCustomer, setEditingCustomer] = useState(null);

  // FIX: Add safety check - ensure pelanggan is always an array
  const safePelanggan = pelanggan || [];

  const filteredCustomers = safePelanggan.filter(customer => {
    // FIX: Add safety checks for customer properties
    if (!customer) return false;

    const matchesSearch =
      customer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone?.includes(searchTerm);

    const matchesType = customerType === 'all' || customer.type === customerType;

    return matchesSearch && matchesType;
  });

  // FUNGSI UNTUK HANDLE TAMBAH PELANGGAN
  const handleAddCustomer = async (customerData) => {
    try {
      await tambahPelanggan(customerData);
      setShowForm(false);
    } catch (err) {
      console.error('Gagal menambah pelanggan:', err);
    }
  };

  // FUNGSI UNTUK HANDLE EDIT PELANGGAN
  const handleEditCustomer = async (customerData) => {
    try {
      await updatePelanggan(editingCustomer.id, customerData);
      setEditingCustomer(null);
      setShowForm(false);
    } catch (err) {
      console.error('Gagal update pelanggan:', err);
    }
  };

  const handleDeleteCustomer = async (id, name) => {
    try {
      await hapusPelanggan(id, name);
    } catch (err) {
      console.error('Gagal menghapus pelanggan:', err);
    }
  };

  // JIKA SEDANG EDIT ATAU TAMBAH, TAMPILKAN FORM
  if (showForm || editingCustomer) {
    return (
      <div className="p-4 animate-fade-in">
        <CustomerForm
          customer={editingCustomer}
          onSave={editingCustomer ? handleEditCustomer : handleAddCustomer}
          onCancel={() => {
            setShowForm(false);
            setEditingCustomer(null);
          }}
          isEditing={!!editingCustomer}
        />
      </div>
    );
  }

  return (
    <div className="p-4 animate-fade-in">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">👥 Manajemen Pelanggan</h1>
          <p className="text-gray-600">Kelola data pelanggan dan pelanggan tetap</p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold flex items-center space-x-2 transition-colors"
        >
          <span>➕</span>
          <span>Tambah Pelanggan</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari pelanggan berdasarkan nama, email, atau telepon..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</span>
            </div>
          </div>

          <div>
            <select
              value={customerType}
              onChange={(e) => setCustomerType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Semua Tipe</option>
              <option value="retail">Retail</option>
              <option value="wholesale">Grosir</option>
            </select>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex justify-center items-center h-32">
          <div className="text-gray-600">Memuat data pelanggan...</div>
        </div>
      )}

      {/* Customers Grid */}
      {!loading && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredCustomers.map((customer) => (
            <div key={customer.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center space-x-3">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      customer.type === 'wholesale' ? 'bg-purple-100' : 'bg-blue-100'
                    }`}>
                      <span className={customer.type === 'wholesale' ? 'text-purple-600' : 'text-blue-600'}>
                        {customer.type === 'wholesale' ? '🏢' : '👤'}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-800">{customer.name || 'N/A'}</h3>
                      <p className={`text-xs font-medium ${
                        customer.type === 'wholesale' ? 'text-purple-600' : 'text-blue-600'
                      }`}>
                        {customer.type === 'wholesale' ? 'Grosir' : 'Retail'}
                      </p>
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <button
                      onClick={() => setEditingCustomer(customer)}
                      className="text-yellow-600 hover:text-yellow-700 p-1"
                    >
                      ✏️
                    </button>
                    <button
                      onClick={() => handleDeleteCustomer(customer.id, customer.name)}
                      className="text-red-600 hover:text-red-700 p-1"
                    >
                      🗑️
                    </button>
                  </div>
                </div>

                <div className="space-y-2 text-sm text-gray-600 mb-3">
                  {customer.email && (
                    <div className="flex items-center space-x-2">
                      <span>📧</span>
                      <span className="truncate">{customer.email}</span>
                    </div>
                  )}
                  {customer.phone && (
                    <div className="flex items-center space-x-2">
                      <span>📞</span>
                      <span>{customer.phone}</span>
                    </div>
                  )}
                  {customer.address && (
                    <div className="flex items-start space-x-2">
                      <span className="mt-0.5">📍</span>
                      <span className="text-xs line-clamp-2">{customer.address}</span>
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-gray-200">
                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span>
                      {customer.transactions?.length || 0} transaksi
                    </span>
                    <span>
                      Bergabung: {customer.createdAt ? new Date(customer.createdAt).toLocaleDateString('id-ID') : 'N/A'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredCustomers.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4 text-gray-300">👥</div>
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Belum ada pelanggan</h3>
          <p className="text-gray-500 mb-4">Mulai dengan menambahkan pelanggan pertama</p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold"
          >
            + Tambah Pelanggan Pertama
          </button>
        </div>
      )}
    </div>
  );
};

export default Customers;