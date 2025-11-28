import React from 'react';
import { useApp } from '../contexts/AppContext';
import Layout from '../components/layout/Layout';
import Login from '../pages/Login';
import Dashboard from '../pages/Dashboard';
import Products from '../pages/Products';
import Categories from '../pages/Categories';
import Transactions from '../pages/Transactions';
import Customers from '../pages/Customers';
import Laporan from '../pages/Laporan';
import EditProduct from '../pages/EditProduct';
import ProductForm from '../pages/ProductForm'; // IMPORT ProductForm

const AppRouter = () => {
  const { currentPage, user } = useApp();

  // Redirect to login if not authenticated
  if (!user && currentPage !== 'login') {
    return <Login />;
  }

  // Show login page
  if (currentPage === 'login') {
    return <Login />;
  }

  // Main app with layout
  return (
    <Layout>
      {currentPage === 'dashboard' && <Dashboard />}
      {currentPage === 'products' && <Products />}
      {currentPage === 'categories' && <Categories />}
      {currentPage === 'transactions' && <Transactions />}
      {currentPage === 'customers' && <Customers />}
      {currentPage === 'laporan' && <Laporan />}
      {currentPage === 'edit-product' && <EditProduct />}
      {currentPage === 'add-product' && <ProductForm />} {/* TAMBAH INI */}
    </Layout>
  );
};

export default AppRouter;