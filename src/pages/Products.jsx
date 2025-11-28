import React, { useState } from 'react';
import { useApp } from '../contexts/AppContext';
import ProductList from '../components/products/ProductList';
import ProductForm from '../components/products/ProductForm';
import InfoTooltip from '../components/onboarding/InfoTooltip';

const Products = () => {
  const { produk, loading, hapusProduk } = useApp();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [showForm, setShowForm] = useState(false);

  const safeProduk = produk || [];

  const filteredProducts = safeProduk.filter(product => {
    if (!product) return false;
    const matchesSearch =
      product.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.sku?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !selectedCategory || product.categoryId?.toString() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // JIKA SHOW FORM, TAMPILKAN FORM
  if (showForm) {
    return (
      <div className="p-4">
        <ProductForm onCancel={() => setShowForm(false)} />
      </div>
    );
  }

  return (
    <div className="p-4 animate-fade-in">
      <ProductList
        products={filteredProducts}
        loading={loading}
        searchTerm={searchTerm}
        selectedCategory={selectedCategory}
        onSearchChange={setSearchTerm}
        onCategoryChange={setSelectedCategory}
        onAddProduct={() => setShowForm(true)}
        onEditProduct={(product) => {
          console.log('Edit product:', product);
        }}
        onDeleteProduct={hapusProduk}
      />
      
      {/* Tambahkan InfoTooltip di komponen ProductList atau buat custom */}
      <div className="hidden">
        {/* Element untuk tooltip reference */}
        <div className="search-section">
          <InfoTooltip content="Cari produk berdasarkan nama atau kode SKU" />
        </div>
        <div className="category-filter">
          <InfoTooltip content="Filter produk berdasarkan kategori tertentu" />
        </div>
        <div className="add-product-btn">
          <InfoTooltip content="Klik untuk menambahkan produk baru" />
        </div>
      </div>
    </div>
  );
};

export default Products;