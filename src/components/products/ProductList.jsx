import React from 'react';
import { useApp } from '../../contexts/AppContext';
import InfoTooltip from '../onboarding/InfoTooltip';

const ProductList = ({
  products,
  loading,
  searchTerm,
  selectedCategory,
  onSearchChange,
  onCategoryChange,
  onAddProduct,
  onEditProduct,
  onDeleteProduct
}) => {
  const { kategori } = useApp();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="loading-spinner"></div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header dengan Search dan Filter */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4 product-header">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 mb-1">
            Manajemen Produk
            <InfoTooltip content="Kelola semua produk inventory Anda. Tambah, edit, hapus, atau cari produk dengan mudah." />
          </h1>
          <p className="text-gray-600">Kelola inventori produk Anda</p>
        </div>

        <button
          onClick={onAddProduct}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold flex items-center space-x-2 transition-colors add-product-btn"
        >
          <span>➕</span>
          <span>Tambah Produk</span>
          <InfoTooltip content="Klik untuk menambahkan produk baru ke dalam inventory toko Anda" position="left" />
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6 search-section">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="md:col-span-2">
            <div className="relative">
              <input
                type="text"
                placeholder="Cari produk berdasarkan nama atau SKU..."
                value={searchTerm}
                onChange={(e) => onSearchChange(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">🔍</span>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <InfoTooltip content="Cari produk berdasarkan nama produk atau kode SKU. Ketik minimal 2 karakter untuk hasil terbaik." />
              </div>
            </div>
          </div>

          <div>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => onCategoryChange(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Semua Kategori</option>
                {kategori.map(kat => (
                  <option key={kat.id} value={kat.id}>{kat.name}</option>
                ))}
              </select>
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                <InfoTooltip content="Filter produk berdasarkan kategori tertentu. Pilih 'Semua Kategori' untuk menampilkan semua produk." />
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mt-3 flex justify-between items-center">
          <div className="text-sm text-gray-600">
            Menampilkan <strong>{products.length}</strong> produk
            {selectedCategory && (
              <span className="text-blue-600"> • Sedang difilter</span>
            )}
            <InfoTooltip content="Jumlah produk yang sesuai dengan pencarian dan filter yang aktif" />
          </div>
          
          {/* Quick Actions */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                onSearchChange('');
                onCategoryChange('');
              }}
              className="text-sm bg-gray-500 hover:bg-gray-600 text-white px-3 py-1 rounded transition-colors"
            >
              🔄 Reset Filter
            </button>
          </div>
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((product) => (
          <div key={product.id} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
            <div className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <span className="text-blue-600">📦</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-800 text-sm">{product.name}</h3>
                    <p className="text-gray-500 text-xs">{product.sku}</p>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  product.stock <= product.minStock
                    ? 'bg-red-100 text-red-800'
                    : 'bg-green-100 text-green-800'
                }`}>
                  {product.stock} stok
                  <InfoTooltip 
                    content={product.stock <= product.minStock 
                      ? "Stok rendah! Segera lakukan restock" 
                      : "Stok produk dalam kondisi aman"
                    } 
                    position="left"
                  />
                </div>
              </div>

              {product.description && (
                <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                  {product.description}
                  <InfoTooltip content={product.description} position="bottom" />
                </p>
              )}

              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-gray-500">
                    Harga
                    <InfoTooltip content="Harga jual produk kepada customer" />
                  </p>
                  <p className="font-bold text-blue-600 text-sm">
                    Rp {parseFloat(product.price).toLocaleString('id-ID')}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-500">
                    Kategori
                    <InfoTooltip content="Kategori produk untuk organisasi dan filter" />
                  </p>
                  <p className="text-xs text-gray-800">{product.category?.name || '-'}</p>
                </div>
              </div>

              <div className="flex space-x-2">
                <button
                  onClick={() => onEditProduct(product)}
                  className="flex-1 bg-yellow-500 hover:bg-yellow-600 text-white py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1"
                >
                  ✏️ Edit
                  <InfoTooltip content="Klik untuk mengedit informasi produk seperti harga, stok, atau deskripsi" position="top" />
                </button>
                <button
                  onClick={() => onDeleteProduct(product.id, product.name)}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1"
                >
                  🗑️ Hapus
                  <InfoTooltip content="Hapus produk dari inventory. Aksi ini tidak dapat dibatalkan!" position="top" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Empty State */}
      {products.length === 0 && (
        <div className="text-center py-12">
          <div className="text-6xl mb-4 text-gray-300">📦</div>
          <h3 className="text-lg font-semibold text-gray-600 mb-2">
            Belum ada produk
            <InfoTooltip content="Mulai bangun inventory toko Anda dengan menambahkan produk pertama" />
          </h3>
          <p className="text-gray-500 mb-4">Mulai dengan menambahkan produk pertama Anda</p>
          <button
            onClick={onAddProduct}
            className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold"
          >
            + Tambah Produk Pertama
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductList;