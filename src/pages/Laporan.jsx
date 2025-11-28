import React, { useState, useRef, useMemo } from 'react';
import { useApp } from '../contexts/AppContext';
import { exportService } from '../services/exportService';
import { formatCurrency } from '../utils/formatters';

const Laporan = () => {
  const { transaksi, produk, pelanggan, tambahNotifikasi } = useApp();
  const [loading, setLoading] = useState(false);
  const [exportType, setExportType] = useState('all');
  const [periodType, setPeriodType] = useState('monthly'); // daily, weekly, monthly, yearly, custom
  const [selectedPeriod, setSelectedPeriod] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1,
    week: getCurrentWeek(),
    date: new Date().toISOString().split('T')[0]
  });
  
  const [customRange, setCustomRange] = useState({
    startDate: '',
    endDate: ''
  });
  
  const pdfRef = useRef();

  // Helper function untuk mendapatkan week number
  function getCurrentWeek() {
    const now = new Date();
    const start = new Date(now.getFullYear(), 0, 1);
    const days = Math.floor((now - start) / (24 * 60 * 60 * 1000));
    return Math.ceil((days + start.getDay() + 1) / 7);
  }

  // Generate options untuk dropdown
  const periodOptions = useMemo(() => {
    const currentYear = new Date().getFullYear();
    const years = Array.from({ length: 5 }, (_, i) => currentYear - i);
    
    const months = [
      { value: 1, label: 'Januari' }, { value: 2, label: 'Februari' },
      { value: 3, label: 'Maret' }, { value: 4, label: 'April' },
      { value: 5, label: 'Mei' }, { value: 6, label: 'Juni' },
      { value: 7, label: 'Juli' }, { value: 8, label: 'Agustus' },
      { value: 9, label: 'September' }, { value: 10, label: 'Oktober' },
      { value: 11, label: 'November' }, { value: 12, label: 'Desember' }
    ];

    const weeks = Array.from({ length: 52 }, (_, i) => i + 1);

    return { years, months, weeks };
  }, []);

  // Filter transactions berdasarkan periode
  const filteredTransactions = useMemo(() => {
    let startDate, endDate;

    switch (periodType) {
      case 'daily':
        startDate = new Date(selectedPeriod.date);
        endDate = new Date(selectedPeriod.date);
        endDate.setHours(23, 59, 59, 999);
        break;

      case 'weekly':
        // Calculate week start and end (Monday to Sunday)
        const year = selectedPeriod.year;
        const week = selectedPeriod.week;
        const firstDayOfYear = new Date(year, 0, 1);
        const daysToFirstMonday = firstDayOfYear.getDay() === 0 ? 1 : 8 - firstDayOfYear.getDay();
        const firstMonday = new Date(year, 0, daysToFirstMonday);
        startDate = new Date(firstMonday);
        startDate.setDate(firstMonday.getDate() + (week - 1) * 7);
        endDate = new Date(startDate);
        endDate.setDate(startDate.getDate() + 6);
        endDate.setHours(23, 59, 59, 999);
        break;

      case 'monthly':
        startDate = new Date(selectedPeriod.year, selectedPeriod.month - 1, 1);
        endDate = new Date(selectedPeriod.year, selectedPeriod.month, 0);
        endDate.setHours(23, 59, 59, 999);
        break;

      case 'yearly':
        startDate = new Date(selectedPeriod.year, 0, 1);
        endDate = new Date(selectedPeriod.year, 11, 31);
        endDate.setHours(23, 59, 59, 999);
        break;

      case 'custom':
        startDate = customRange.startDate ? new Date(customRange.startDate) : null;
        endDate = customRange.endDate ? new Date(customRange.endDate) : null;
        if (endDate) endDate.setHours(23, 59, 59, 999);
        break;

      default:
        return transaksi;
    }

    return transaksi.filter(transaction => {
      const transactionDate = new Date(transaction.transactionDate);
      
      if (startDate && endDate) {
        return transactionDate >= startDate && transactionDate <= endDate;
      } else if (startDate) {
        return transactionDate >= startDate;
      } else if (endDate) {
        return transactionDate <= endDate;
      }
      
      return true;
    });
  }, [transaksi, periodType, selectedPeriod, customRange]);

  // Format period label untuk display
  const getPeriodLabel = () => {
    switch (periodType) {
      case 'daily':
        return new Date(selectedPeriod.date).toLocaleDateString('id-ID', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        });
      
      case 'weekly':
        const weekStart = new Date();
        weekStart.setDate(new Date().getDate() - new Date().getDay() + 1 + (selectedPeriod.week - getCurrentWeek()) * 7);
        const weekEnd = new Date(weekStart);
        weekEnd.setDate(weekStart.getDate() + 6);
        
        return `Minggu ke-${selectedPeriod.week} (${weekStart.toLocaleDateString('id-ID')} - ${weekEnd.toLocaleDateString('id-ID')})`;
      
      case 'monthly':
        return `${periodOptions.months.find(m => m.value === selectedPeriod.month)?.label} ${selectedPeriod.year}`;
      
      case 'yearly':
        return `Tahun ${selectedPeriod.year}`;
      
      case 'custom':
        if (customRange.startDate && customRange.endDate) {
          return `${new Date(customRange.startDate).toLocaleDateString('id-ID')} - ${new Date(customRange.endDate).toLocaleDateString('id-ID')}`;
        }
        return 'Periode Kustom';
      
      default:
        return 'Semua Periode';
    }
  };

  // Calculate statistics
  const statistics = useMemo(() => {
    const salesTransactions = filteredTransactions.filter(t => t.type === 'sale' && t.status === 'completed');
    const purchaseTransactions = filteredTransactions.filter(t => t.type === 'purchase' && t.status === 'completed');
    
    const totalPenjualan = salesTransactions.reduce((sum, t) => sum + parseFloat(t.totalAmount), 0);
    const totalPembelian = purchaseTransactions.reduce((sum, t) => sum + parseFloat(t.totalAmount), 0);
    const totalTransaksi = filteredTransactions.length;
    const rataRataTransaksi = totalTransaksi > 0 ? totalPenjualan / totalTransaksi : 0;
    
    // Daily averages for comparison
    const getDaysInPeriod = () => {
      switch (periodType) {
        case 'daily': return 1;
        case 'weekly': return 7;
        case 'monthly': return new Date(selectedPeriod.year, selectedPeriod.month, 0).getDate();
        case 'yearly': return 365;
        case 'custom': 
          if (customRange.startDate && customRange.endDate) {
            const diffTime = Math.abs(new Date(customRange.endDate) - new Date(customRange.startDate));
            return Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
          }
          return 1;
        default: return 1;
      }
    };
    
    const daysInPeriod = getDaysInPeriod();
    const penjualanPerHari = totalPenjualan / daysInPeriod;
    const transaksiPerHari = totalTransaksi / daysInPeriod;

    return {
      totalPenjualan,
      totalPembelian,
      totalTransaksi,
      rataRataTransaksi,
      penjualanPerHari,
      transaksiPerHari,
      daysInPeriod,
      salesCount: salesTransactions.length,
      purchaseCount: purchaseTransactions.length
    };
  }, [filteredTransactions, periodType, selectedPeriod, customRange]);

  // Export functions (tetap sama seperti sebelumnya)
  const handleExportPDF = async () => {
    setLoading(true);
    try {
      if (!pdfRef.current) {
        throw new Error('Element tidak ditemukan');
      }

      const periodLabel = getPeriodLabel().replace(/[^a-zA-Z0-9]/g, '_');
      await exportService.exportToPDF(pdfRef.current, `laporan-${periodLabel}-${new Date().toISOString().split('T')[0]}.pdf`);
      tambahNotifikasi('✅ Laporan PDF berhasil diexport!', 'success');
    } catch (error) {
      console.error('PDF Export Error:', error);
      tambahNotifikasi('❌ Gagal mengexport PDF: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    setLoading(true);
    try {
      let data = [];
      let filename = '';

      switch (exportType) {
        case 'products':
          data = exportService.formatProductsForExcel(produk);
          filename = `data-produk-${getPeriodLabel().replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`;
          break;
        case 'transactions':
          data = exportService.formatTransactionsForExcel(filteredTransactions);
          filename = `data-transaksi-${getPeriodLabel().replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`;
          break;
        case 'all':
        default:
          const productsData = exportService.formatProductsForExcel(produk);
          const transactionsData = exportService.formatTransactionsForExcel(filteredTransactions);
          data = [...productsData, ...transactionsData];
          filename = `laporan-lengkap-${getPeriodLabel().replace(/[^a-zA-Z0-9]/g, '_')}.xlsx`;
          break;
      }

      exportService.exportToExcel(data, filename);
      tambahNotifikasi('✅ Data berhasil diexport ke Excel!', 'success');
    } catch (error) {
      console.error('Excel Export Error:', error);
      tambahNotifikasi('❌ Gagal mengexport Excel: ' + error.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Render period controls berdasarkan tipe periode
  const renderPeriodControls = () => {
    switch (periodType) {
      case 'daily':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Pilih Tanggal</label>
            <input
              type="date"
              value={selectedPeriod.date}
              onChange={(e) => setSelectedPeriod({...selectedPeriod, date: e.target.value})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>
        );

      case 'weekly':
        return (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tahun</label>
              <select
                value={selectedPeriod.year}
                onChange={(e) => setSelectedPeriod({...selectedPeriod, year: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {periodOptions.years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Minggu</label>
              <select
                value={selectedPeriod.week}
                onChange={(e) => setSelectedPeriod({...selectedPeriod, week: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {periodOptions.weeks.map(week => (
                  <option key={week} value={week}>Minggu {week}</option>
                ))}
              </select>
            </div>
          </div>
        );

      case 'monthly':
        return (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tahun</label>
              <select
                value={selectedPeriod.year}
                onChange={(e) => setSelectedPeriod({...selectedPeriod, year: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {periodOptions.years.map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Bulan</label>
              <select
                value={selectedPeriod.month}
                onChange={(e) => setSelectedPeriod({...selectedPeriod, month: parseInt(e.target.value)})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {periodOptions.months.map(month => (
                  <option key={month.value} value={month.value}>{month.label}</option>
                ))}
              </select>
            </div>
          </div>
        );

      case 'yearly':
        return (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Tahun</label>
            <select
              value={selectedPeriod.year}
              onChange={(e) => setSelectedPeriod({...selectedPeriod, year: parseInt(e.target.value)})}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              {periodOptions.years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        );

      case 'custom':
        return (
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Mulai</label>
              <input
                type="date"
                value={customRange.startDate}
                onChange={(e) => setCustomRange({...customRange, startDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tanggal Akhir</label>
              <input
                type="date"
                value={customRange.endDate}
                onChange={(e) => setCustomRange({...customRange, endDate: e.target.value})}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="p-4 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-2">📈 Laporan & Analytics</h1>
        <p className="text-gray-600">Analisis data penjualan dan kinerja bisnis</p>
      </div>

      {/* Period Selection */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Pilih Periode Laporan</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
          {[
            { value: 'daily', label: '📅 Harian', icon: '📅' },
            { value: 'weekly', label: '📆 Mingguan', icon: '📆' },
            { value: 'monthly', label: '📊 Bulanan', icon: '📊' },
            { value: 'yearly', label: '🎯 Tahunan', icon: '🎯' },
            { value: 'custom', label: '⚙️ Kustom', icon: '⚙️' }
          ].map(period => (
            <button
              key={period.value}
              onClick={() => setPeriodType(period.value)}
              className={`p-3 rounded-lg border-2 transition-all ${
                periodType === period.value 
                  ? 'border-blue-500 bg-blue-50 text-blue-700' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="text-lg mb-1">{period.icon}</div>
              <div className="text-sm font-medium">{period.label}</div>
            </button>
          ))}
        </div>

        <div className="mb-3">
          <div className="text-sm text-gray-600 mb-2">
            Periode Terpilih: <span className="font-semibold text-blue-600">{getPeriodLabel()}</span>
          </div>
          {renderPeriodControls()}
        </div>

        <div className="text-xs text-gray-500">
          💡 <strong>Harian:</strong> Analisis performa harian | 
          <strong> Mingguan:</strong> Trend mingguan | 
          <strong> Bulanan:</strong> Laporan bulanan | 
          <strong> Tahunan:</strong> Overview tahunan
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Total Penjualan</p>
              <p className="text-xl font-bold mt-1">{formatCurrency(statistics.totalPenjualan)}</p>
              <p className="text-blue-200 text-xs mt-1">
                {formatCurrency(statistics.penjualanPerHari)}/hari
              </p>
            </div>
            <div className="text-2xl">💰</div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-green-500 to-green-600 text-white p-4 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Total Transaksi</p>
              <p className="text-xl font-bold mt-1">{statistics.totalTransaksi}</p>
              <p className="text-green-200 text-xs mt-1">
                {statistics.transaksiPerHari.toFixed(1)}/hari
              </p>
            </div>
            <div className="text-2xl">📊</div>
          </div>
        </div>
        
        <div className="bg-gradient-to-r from-purple-500 to-purple-600 text-white p-4 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Rata-rata Transaksi</p>
              <p className="text-xl font-bold mt-1">{formatCurrency(statistics.rataRataTransaksi)}</p>
              <p className="text-purple-200 text-xs mt-1">
                {statistics.salesCount} penjualan
              </p>
            </div>
            <div className="text-2xl">📈</div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-orange-500 to-orange-600 text-white p-4 rounded-xl shadow-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm">Total Pembelian</p>
              <p className="text-xl font-bold mt-1">{formatCurrency(statistics.totalPembelian)}</p>
              <p className="text-orange-200 text-xs mt-1">
                {statistics.purchaseCount} transaksi
              </p>
            </div>
            <div className="text-2xl">🛒</div>
          </div>
        </div>
      </div>

      {/* Export Controls - Tetap sama */}
      <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-3">Export Laporan</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tipe Data</label>
            <select
              value={exportType}
              onChange={(e) => setExportType(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Semua Data (Produk + Transaksi)</option>
              <option value="products">Data Produk</option>
              <option value="transactions">Data Transaksi</option>
            </select>
          </div>
          
          <div className="flex items-end space-x-3">
            <button
              onClick={handleExportPDF}
              disabled={loading}
              className="flex-1 flex items-center justify-center space-x-2 bg-red-500 hover:bg-red-600 text-white py-2 px-4 rounded-lg font-semibold disabled:opacity-50 transition-colors"
            >
              <span>📄</span>
              <span>{loading ? 'Exporting...' : 'Export PDF'}</span>
            </button>
            
            <button
              onClick={handleExportExcel}
              disabled={loading}
              className="flex-1 flex items-center justify-center space-x-2 bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg font-semibold disabled:opacity-50 transition-colors"
            >
              <span>📊</span>
              <span>{loading ? 'Exporting...' : 'Export Excel'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Report Preview - Tetap sama */}
      <div ref={pdfRef} className="bg-white rounded-xl shadow-lg p-6 no-print">
        {/* ... (sama seperti sebelumnya) ... */}
      </div>
    </div>
  );
};

export default Laporan;