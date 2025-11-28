import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';

const TransactionForm = ({ onSave, onCancel }) => {
  const { produk, pelanggan, buatTransaksi, loading } = useApp();
  const [form, setForm] = useState({
    type: 'sale',
    customerId: '',
    transactionDate: new Date().toISOString().split('T')[0],
    status: 'completed',
    items: [{ productId: '', quantity: 1, unitPrice: 0, subtotal: 0 }]
  });

  // Update item dan calculate subtotal
  const updateItem = (index, field, value) => {
    setForm(prev => {
      const newItems = prev.items.map((item, i) => {
        if (i === index) {
          const updatedItem = { ...item, [field]: value };
          
          // Calculate subtotal jika quantity atau unitPrice berubah
          if (field === 'quantity' || field === 'unitPrice') {
            const quantity = field === 'quantity' ? parseInt(value) || 0 : item.quantity;
            const unitPrice = field === 'unitPrice' ? parseFloat(value) || 0 : item.unitPrice;
            updatedItem.subtotal = quantity * unitPrice;
          }
          
          return updatedItem;
        }
        return item;
      });
      
      return { ...prev, items: newItems };
    });
  };

  const addItem = () => {
    setForm(prev => ({
      ...prev,
      items: [...prev.items, { productId: '', quantity: 1, unitPrice: 0, subtotal: 0 }]
    }));
  };

  const removeItem = (index) => {
    if (form.items.length > 1) {
      setForm(prev => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index)
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // Calculate total amount
      const totalAmount = form.items.reduce((total, item) => {
        return total + (item.subtotal || 0);
      }, 0);

      // Format items dengan field yang benar (price bukan unitPrice)
      const items = form.items
        .filter(item => item.productId) // Hanya item dengan productId
        .map(item => ({
          productId: parseInt(item.productId),
          quantity: parseInt(item.quantity),
          price: parseFloat(item.unitPrice), // GUNAKAN price BUKAN unitPrice
          subtotal: item.subtotal
        }));

      // Pastikan ada minimal 1 item
      if (items.length === 0) {
        alert('Pilih minimal 1 produk!');
        return;
      }

      const transactionData = {
        type: form.type,
        customerId: form.customerId ? parseInt(form.customerId) : null,
        transactionDate: form.transactionDate,
        status: form.status,
        totalAmount: totalAmount,
        items: items
      };

      console.log('📦 Data transaksi ke backend:', transactionData);
      await onSave(transactionData);
    } catch (error) {
      console.error('❌ Gagal membuat transaksi:', error);
      console.error('📋 Detail error:', error.response?.data);
      alert('Gagal membuat transaksi: ' + (error.response?.data?.message || 'Cek console'));
    }
  };

  // Calculate total
  const totalAmount = form.items.reduce((sum, item) => sum + (item.subtotal || 0), 0);

  return (
    <div className="max-w-4xl mx-auto p-4">
      <div className="mb-6">
        <button 
          onClick={onCancel}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 mb-4 transition-colors"
        >
          <span>←</span>
          <span>Kembali ke Daftar Transaksi</span>
        </button>
        <h1 className="text-2xl font-bold text-gray-800 mb-2">Tambah Transaksi Baru</h1>
        <p className="text-gray-600">Isi form untuk membuat transaksi penjualan atau pembelian</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6">
        {/* Basic Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipe Transaksi <span className="text-red-500">*</span>
            </label>
            <select 
              value={form.type}
              onChange={(e) => setForm({...form, type: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="sale">🛒 Penjualan</option>
              <option value="purchase">📥 Pembelian</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tanggal Transaksi <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={form.transactionDate}
              onChange={(e) => setForm({...form, transactionDate: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pelanggan
            </label>
            <select 
              value={form.customerId}
              onChange={(e) => setForm({...form, customerId: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="">Pilih Pelanggan</option>
              {pelanggan.map(customer => (
                <option key={customer.id} value={customer.id}>{customer.name}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status <span className="text-red-500">*</span>
            </label>
            <select 
              value={form.status}
              onChange={(e) => setForm({...form, status: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            >
              <option value="pending">⏳ Pending</option>
              <option value="completed">✅ Selesai</option>
              <option value="cancelled">❌ Dibatalkan</option>
            </select>
          </div>
        </div>

        {/* Items Section */}
        <div className="mb-6">
          <div className="flex justify-between items-center mb-4">
            <label className="block text-sm font-medium text-gray-700">
              Items Transaksi <span className="text-red-500">*</span>
            </label>
            <button
              type="button"
              onClick={addItem}
              className="bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-lg text-sm font-semibold transition-colors"
            >
              ➕ Tambah Item
            </button>
          </div>

          {form.items.map((item, index) => (
            <div key={index} className="border border-gray-200 rounded-lg p-4 mb-3 bg-gray-50">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-end">
                <div className="md:col-span-5">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Produk</label>
                  <select 
                    value={item.productId}
                    onChange={(e) => updateItem(index, 'productId', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  >
                    <option value="">Pilih Produk</option>
                    {produk.map(product => (
                      <option key={product.id} value={product.id}>
                        {product.name} - Rp {product.price?.toLocaleString('id-ID')}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Qty</label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(index, 'quantity', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="md:col-span-3">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Harga Satuan</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={item.unitPrice}
                    onChange={(e) => updateItem(index, 'unitPrice', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div className="md:col-span-1">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Subtotal</label>
                  <div className="px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm font-semibold">
                    Rp {item.subtotal?.toLocaleString('id-ID') || '0'}
                  </div>
                </div>

                <div className="md:col-span-1">
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="w-full bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors"
                    disabled={form.items.length === 1}
                  >
                    🗑️
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Total */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex justify-between items-center">
            <span className="text-lg font-semibold text-gray-800">Total Transaksi:</span>
            <span className="text-2xl font-bold text-blue-600">
              Rp {totalAmount.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex space-x-3">
          <button
            type="submit"
            disabled={loading || totalAmount === 0}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? '⏳ Menyimpan...' : '💾 Simpan Transaksi'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50 transition-colors"
          >
            ❌ Batal
          </button>
        </div>
      </form>
    </div>
  );
};

export default TransactionForm;