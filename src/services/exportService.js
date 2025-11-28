import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import * as XLSX from 'xlsx';

export const exportService = {
  // Export ke PDF
  exportToPDF: async (element, filename = 'laporan.pdf') => {
    try {
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const pageHeight = 295;
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      pdf.save(filename);
      return true;
    } catch (error) {
      console.error('PDF export error:', error);
      throw new Error('Gagal mengexport ke PDF');
    }
  },

  // Export ke Excel
  exportToExcel: (data, filename = 'laporan.xlsx') => {
    try {
      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Laporan');
      XLSX.writeFile(workbook, filename);
      return true;
    } catch (error) {
      console.error('Excel export error:', error);
      throw new Error('Gagal mengexport ke Excel');
    }
  },

  // Format data untuk Excel
  formatProductsForExcel: (products) => {
    return products.map(product => ({
      'Nama Produk': product.name,
      'SKU': product.sku,
      'Kategori': product.category?.name || '-',
      'Harga': `Rp ${parseFloat(product.price).toLocaleString('id-ID')}`,
      'Stok': product.stock,
      'Stok Minimum': product.minStock,
      'Status Stok': product.stock <= product.minStock ? 'RENDAH' : 'NORMAL',
      'Deskripsi': product.description || '-'
    }));
  },

  formatTransactionsForExcel: (transactions) => {
    return transactions.map(transaction => ({
      'No. Transaksi': transaction.transactionNumber,
      'Tipe': transaction.type === 'sale' ? 'Penjualan' : 'Pembelian',
      'Total': `Rp ${parseFloat(transaction.totalAmount).toLocaleString('id-ID')}`,
      'Tanggal': new Date(transaction.transactionDate).toLocaleDateString('id-ID'),
      'Status': transaction.status === 'completed' ? 'Selesai' : 'Pending',
      'Metode Pembayaran': transaction.paymentStatus || '-'
    }));
  }
};