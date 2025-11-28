import React, { createContext, useContext, useState, useEffect } from 'react';
import axios from 'axios';
import { categoriesService } from '../services/categories';
import { productsService } from '../services/products';
import { transactionsService } from '../services/transactions';
import { customersService } from '../services/customers';

// Create Context
const AppContext = createContext();

// Custom Hook untuk menggunakan context
export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

// Provider Component
export const AppProvider = ({ children }) => {
  // State dasar
  const [currentPage, setCurrentPage] = useState('login');
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // State data
  const [produk, setProduk] = useState([]);
  const [kategori, setKategori] = useState([]);
  const [transaksi, setTransaksi] = useState([]);
  const [pelanggan, setPelanggan] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [editingProduct, setEditingProduct] = useState(null);

  // Initialize app saat pertama load
  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');

    if (token && userData) {
      try {
        // Set header axios
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

        // Set user state
        const userObj = JSON.parse(userData);
        setUser(userObj);
        setCurrentPage('dashboard');

        console.log('Auto-login success:', userObj.name);
      } catch (error) {
        console.error('Auto-login failed:', error);
        logout();
      }
    }
  }, []);

  // ==================== AUTH FUNCTIONS ====================
  const login = async (email, password) => {
    setLoading(true);
    try {
      const response = await axios.post('http://localhost:5000/api/auth/login', {
        email,
        password
      });

      const { user: userData, token } = response.data.data;

      // Simpan ke localStorage
      localStorage.setItem('token', token);
      localStorage.setItem('user', JSON.stringify(userData));

      // Set header dan state
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      setUser(userData);
      setCurrentPage('dashboard');

      // Load data setelah login
      await muatData();

      console.log('Login success:', userData.name);
      return { success: true };

    } catch (error) {
      console.error('Login error:', error);
      const message = error.response?.data?.message || 'Login failed';
      return { success: false, message };
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    // Hapus dari localStorage
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    // Reset state
    setUser(null);
    setCurrentPage('login');
    setProduk([]);
    setKategori([]);
    setTransaksi([]);
    setPelanggan([]);
    setNotifications([]);
    setEditingProduct(null);

    // Hapus header axios
    delete axios.defaults.headers.common['Authorization'];

    console.log('Logged out');
  };

  // ==================== NOTIFICATION FUNCTIONS ====================
  const tambahNotifikasi = (pesan, tipe = 'info') => {
    const notif = {
      id: Date.now() + Math.random(),
      pesan,
      tipe,
      waktu: new Date().toLocaleTimeString('id-ID', { 
        hour: '2-digit', 
        minute: '2-digit',
        second: '2-digit'
      })
    };
    
    setNotifications(prev => [notif, ...prev.slice(0, 5)]);
    
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== notif.id));
    }, 5000);
  };

  const hapusNotifikasi = (id) => {
    setNotifications(prev => prev.filter(notif => notif.id !== id));
  };

  // ==================== CATEGORY FUNCTIONS ====================
  const muatKategori = async () => {
    setLoading(true);
    try {
      const response = await categoriesService.getAll();
      setKategori(response.data.data || []);
    } catch (error) {
      console.error('Error loading categories:', error);
      tambahNotifikasi('Gagal memuat kategori', 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const tambahKategori = async (categoryData) => {
    setLoading(true);
    try {
      console.log('Adding category:', categoryData);
      const response = await categoriesService.create(categoryData);
      console.log('Category added:', response.data);
      
      // Refresh kategori list
      await muatKategori();
      
      tambahNotifikasi('Kategori berhasil ditambahkan', 'success');
      return response.data;
    } catch (error) {
      console.error('Error adding category:', error);
      const errorMessage = error.response?.data?.message || 'Gagal menambah kategori';
      tambahNotifikasi(errorMessage, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateKategori = async (id, categoryData) => {
    setLoading(true);
    try {
      const response = await categoriesService.update(id, categoryData);
      await muatKategori();
      tambahNotifikasi('Kategori berhasil diupdate', 'success');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal update kategori';
      tambahNotifikasi(errorMessage, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const hapusKategori = async (id, namaKategori = 'Kategori') => {
    if (!window.confirm(`Yakin ingin menghapus kategori "${namaKategori}"?`)) {
      return;
    }

    setLoading(true);
    try {
      await categoriesService.delete(id);
      await muatKategori();
      tambahNotifikasi('Kategori berhasil dihapus', 'success');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal menghapus kategori';
      tambahNotifikasi(errorMessage, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // ==================== PRODUCT FUNCTIONS ====================
  const muatProduk = async () => {
    setLoading(true);
    try {
      const response = await productsService.getAll();
      setProduk(response.data.data || []);
    } catch (error) {
      console.error('Error loading products:', error);
      tambahNotifikasi('Gagal memuat produk', 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const tambahProduk = async (productData) => {
    setLoading(true);
    try {
      console.log('Adding product:', productData);
      const response = await productsService.create(productData);
      console.log('Product added:', response.data);
      
      // Refresh produk list
      await muatProduk();
      
      tambahNotifikasi('Produk berhasil ditambahkan', 'success');
      return response.data;
    } catch (error) {
      console.error('Error adding product:', error);
      const errorMessage = error.response?.data?.message || 'Gagal menambah produk';
      tambahNotifikasi(errorMessage, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const updateProduk = async (id, productData) => {
    setLoading(true);
    try {
      const response = await productsService.update(id, productData);
      await muatProduk();
      tambahNotifikasi('Produk berhasil diupdate', 'success');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal update produk';
      tambahNotifikasi(errorMessage, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const hapusProduk = async (id, namaProduk = 'Produk') => {
    if (!window.confirm(`Yakin ingin menghapus produk "${namaProduk}"?`)) {
      return;
    }

    setLoading(true);
    try {
      await productsService.delete(id);
      await muatProduk();
      tambahNotifikasi('Produk berhasil dihapus', 'success');
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal menghapus produk';
      tambahNotifikasi(errorMessage, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const mulaiEditProduk = (produk) => {
    setEditingProduct(produk);
    setCurrentPage('edit-product');
  };

  const selesaiEditProduk = () => {
    setEditingProduct(null);
    setCurrentPage('products');
  };

  // ==================== CUSTOMER FUNCTIONS ====================
  const muatPelanggan = async () => {
    setLoading(true);
    try {
      const response = await customersService.getAll();
      setPelanggan(response.data.data || []);
    } catch (error) {
      console.error('Error loading customers:', error);
      tambahNotifikasi('Gagal memuat pelanggan', 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const tambahPelanggan = async (customerData) => {
    setLoading(true);
    try {
      const response = await customersService.create(customerData);
      await muatPelanggan();
      tambahNotifikasi('Pelanggan berhasil ditambahkan', 'success');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal menambah pelanggan';
      tambahNotifikasi(errorMessage, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // ==================== TRANSACTION FUNCTIONS ====================
  const muatTransaksi = async () => {
    setLoading(true);
    try {
      const response = await transactionsService.getAll();
      setTransaksi(response.data.data || []);
    } catch (error) {
      console.error('Error loading transactions:', error);
      tambahNotifikasi('Gagal memuat transaksi', 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const buatTransaksi = async (transactionData) => {
    setLoading(true);
    try {
      const response = await transactionsService.create(transactionData);
      await muatTransaksi();
      tambahNotifikasi('Transaksi berhasil dibuat', 'success');
      return response.data;
    } catch (error) {
      const errorMessage = error.response?.data?.message || 'Gagal membuat transaksi';
      tambahNotifikasi(errorMessage, 'error');
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // ==================== DATA LOADING ====================
  const muatData = async () => {
    if (!user) return;
    
    setLoading(true);
    try {
      // Load semua data yang diperlukan
      await Promise.all([
        muatKategori(),
        muatProduk(),
        muatPelanggan(),
        muatTransaksi()
      ]);
      
    } catch (error) {
      console.error('Error loading data:', error);
      tambahNotifikasi('Gagal memuat data', 'error');
    } finally {
      setLoading(false);
    }
  };

  // Auto load data setelah login
  useEffect(() => {
    if (user) {
      muatData();
    }
  }, [user]);

  // ==================== UTILITY FUNCTIONS ====================
  const getProdukById = (id) => {
    return produk.find(p => p.id === id);
  };

  const getKategoriById = (id) => {
    return kategori.find(k => k.id === id);
  };

  const getPelangganById = (id) => {
    return pelanggan.find(c => c.id === id);
  };

  const getTransaksiById = (id) => {
    return transaksi.find(t => t.id === id);
  };

  const getProdukStokRendah = () => {
    return produk.filter(p => p.stock <= p.minStock);
  };

  const getTotalPenjualan = () => {
    return transaksi
      .filter(t => t.type === 'sale' && t.status === 'completed')
      .reduce((total, t) => total + parseFloat(t.totalAmount || 0), 0);
  };

  const getTotalPelanggan = () => {
    return pelanggan.length;
  };

  const getTotalTransaksiHariIni = () => {
    const today = new Date().toISOString().split('T')[0];
    return transaksi.filter(t => 
      t.transactionDate && t.transactionDate.includes(today)
    ).length;
  };

  // ==================== CONTEXT VALUE ====================
  const value = {
    // State
    currentPage,
    user,
    loading,
    sidebarOpen,
    produk,
    kategori,
    transaksi,
    pelanggan,
    notifications,
    editingProduct,

    // Setters
    setCurrentPage,
    setSidebarOpen,
    setProduk,
    setKategori,
    setTransaksi,
    setPelanggan,
    setNotifications,
    setEditingProduct,

    // Auth functions
    login,
    logout,

    // Notification functions
    tambahNotifikasi,
    hapusNotifikasi,

    // Category functions
    muatKategori,
    tambahKategori,
    updateKategori,
    hapusKategori,

    // Product functions
    muatProduk,
    tambahProduk,
    updateProduk,
    hapusProduk,
    mulaiEditProduk,
    selesaiEditProduk,

    // Customer functions
    muatPelanggan,
    tambahPelanggan,

    // Transaction functions
    muatTransaksi,
    buatTransaksi,

    // Data loading
    muatData,

    // Utility functions
    getProdukById,
    getKategoriById,
    getPelangganById,
    getTransaksiById,
    getProdukStokRendah,
    getTotalPenjualan,
    getTotalPelanggan,
    getTotalTransaksiHariIni,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
};