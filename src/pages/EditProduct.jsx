import React from 'react';
import { useApp } from '../contexts/AppContext';
import ProductForm from './ProductForm';

const EditProduct = () => {
  const { editingProduct } = useApp(); // You'll need to add this to context

  if (!editingProduct) {
    return (
      <div className="p-4">
        <div className="text-center py-8">
          <p className="text-gray-600">Data produk tidak ditemukan</p>
        </div>
      </div>
    );
  }

  return <ProductForm editingProduct={editingProduct} />;
};

export default EditProduct;