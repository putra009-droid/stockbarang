import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';

const Categories = () => {
  const { kategori, tambahKategori, loading } = useApp();
  const [showForm, setShowForm] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '' });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await tambahKategori(newCategory);
      setNewCategory({ name: '', description: '' });
      setShowForm(false);
    } catch (error) {
      // Error handled in context
    }
  };

  // Jika show form, tampilkan form tambah kategori
  if (showForm) {
    return (
      <div className="p-4">
        <div className="max-w-md mx-auto">
          <div className="mb-6">
            <button
              onClick={() => setShowForm(false)}
              className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 mb-4"
            >
              <span>←</span>
              <span>Kembali ke Kategori</span>
            </button>
            <h1 className="text-2xl font-bold text-gray-800">Tambah Kategori Baru</h1>
          </div>

          <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-6">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Nama Kategori *
              </label>
              <input
                type="text"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={newCategory.name}
                onChange={(e) => setNewCategory({...newCategory, name: e.target.value})}
                required
                disabled={loading}
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deskripsi
              </label>
              <textarea
                rows="3"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                value={newCategory.description}
                onChange={(e) => setNewCategory({...newCategory, description: e.target.value})}
                placeholder="Deskripsi kategori (opsional)"
                disabled={loading}
              />
            </div>

            <div className="flex space-x-3">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 bg-blue-500 hover:bg-blue-600 text-white py-2 rounded-lg font-semibold disabled:opacity-50"
              >
                {loading ? 'Menyimpan...' : '💾 Simpan Kategori'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                disabled={loading}
                className="flex-1 bg-gray-500 hover:bg-gray-600 text-white py-2 rounded-lg disabled:opacity-50"
              >
                ❌ Batal
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 animate-fade-in">
      {/* Header dengan tombol tambah */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Kategori Produk</h1>
          <p className="text-gray-600">Kelola kategori untuk organisasi produk</p>
        </div>

        <button
          onClick={() => setShowForm(true)}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold flex items-center space-x-2 transition-colors"
        >
          <span>➕</span>
          <span>Tambah Kategori</span>
        </button>
      </div>

      {/* Grid Kategori */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {kategori.map((category) => (
          <div key={category.id} className="bg-white rounded-xl shadow-lg p-4 hover:shadow-xl transition-shadow">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <span className="text-purple-600 text-lg">🏷️</span>
              </div>
              <div>
                <h3 className="font-bold text-gray-800">{category.name}</h3>
                <p className="text-gray-600 text-sm">
                  {category.products?.length || 0} produk
                </p>
              </div>
            </div>
            {category.description && (
              <p className="text-gray-500 text-sm mt-3">{category.description}</p>
            )}
          </div>
        ))}
      </div>

      {/* Empty State */}
      {kategori.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4 text-gray-300">🏷️</div>
          <h3 className="text-lg font-semibold text-gray-600 mb-2">Belum ada kategori</h3>
          <p className="text-gray-500 mb-4">Mulai dengan menambahkan kategori pertama</p>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold"
          >
            + Tambah Kategori Pertama
          </button>
        </div>
      )}
    </div>
  );
};

export default Categories;