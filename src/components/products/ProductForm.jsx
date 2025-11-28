import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
// HAPUS BARIS INI: import { useProducts } from '../../hooks/useProducts';

const ProductForm = ({ editingProduct = null, onCancel }) => {
  const { kategori, tambahProduk, updateProduk, loading } = useApp(); // GANTI useProducts() dengan useApp()

  const [form, setForm] = useState({
    name: editingProduct?.name || '',
    description: editingProduct?.description || '',
    sku: editingProduct?.sku || '',
    price: editingProduct?.price?.toString() || '',
    stock: editingProduct?.stock?.toString() || '',
    minStock: editingProduct?.minStock?.toString() || '',
    categoryId: editingProduct?.categoryId?.toString() || ''
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const productData = {
        ...form,
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
        minStock: parseInt(form.minStock),
        categoryId: parseInt(form.categoryId)
      };

      if (editingProduct) {
        await updateProduk(editingProduct.id, productData);
      } else {
        await tambahProduk(productData);
      }

      if (onCancel) onCancel();
    } catch (error) {
      // Error handled in context
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="mb-6">
        <button
          onClick={onCancel}
          className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 mb-4 transition-colors"
        >
          <span>←</span>
          <span>Kembali ke Daftar Produk</span>
        </button>
        <h1 className="text-2xl font-bold text-gray-800">
          {editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}
        </h1>
        <p className="text-gray-600 mt-1">
          {editingProduct ? 'Perbarui informasi produk' : 'Isi form untuk menambah produk baru'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Nama Produk <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({...form, name: e.target.value})}
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              SKU <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              className="form-input"
              value={form.sku}
              onChange={(e) => setForm({...form, sku: e.target.value})}
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Harga <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              step="0.01"
              min="0"
              className="form-input"
              value={form.price}
              onChange={(e) => setForm({...form, price: e.target.value})}
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stok <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              className="form-input"
              value={form.stock}
              onChange={(e) => setForm({...form, stock: e.target.value})}
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Stok Minimum <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              className="form-input"
              value={form.minStock}
              onChange={(e) => setForm({...form, minStock: e.target.value})}
              required
              disabled={loading}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Kategori <span className="text-red-500">*</span>
            </label>
            <select
              className="form-input"
              value={form.categoryId}
              onChange={(e) => setForm({...form, categoryId: e.target.value})}
              required
              disabled={loading}
            >
              <option value="">Pilih Kategori</option>
              {kategori.map(kat => (
                <option key={kat.id} value={kat.id}>{kat.name}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
          <textarea
            rows="3"
            className="form-textarea"
            value={form.description}
            onChange={(e) => setForm({...form, description: e.target.value})}
            placeholder="Deskripsi produk (opsional)"
            disabled={loading}
          />
        </div>

        <div className="flex space-x-3">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? '⏳ Menyimpan...' : (editingProduct ? '💾 Update Produk' : '💾 Simpan Produk')}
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

export default ProductForm;