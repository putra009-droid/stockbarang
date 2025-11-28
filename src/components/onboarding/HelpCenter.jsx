import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';

const HelpCenter = () => {
  const [showHelp, setShowHelp] = useState(false);
  const { currentPage } = useApp();

  const helpContent = {
    dashboard: {
      title: "Bantuan Dashboard",
      sections: [
        {
          title: "📊 Statistik Utama",
          content: "Lihat ringkasan performa bisnis Anda: total penjualan, jumlah transaksi, pelanggan, dan produk."
        },
        {
          title: "⚠️ Peringatan Stok",
          content: "Sistem akan menampilkan produk yang perlu restock. Klik untuk langsung ke manajemen produk."
        },
        {
          title: "📈 Aktivitas Terbaru",
          content: "Pantau transaksi dan produk terbaru yang ditambahkan."
        }
      ]
    },
    products: {
      title: "Bantuan Manajemen Produk",
      sections: [
        {
          title: "🔍 Pencarian Cepat",
          content: "Gunakan kolom search untuk mencari produk berdasarkan nama atau kode SKU."
        },
        {
          title: "🏷️ Filter Kategori",
          content: "Filter produk berdasarkan kategori untuk melihat produk tertentu saja."
        },
        {
          title: "➕ Tambah Produk Baru",
          content: "Klik tombol 'Tambah Produk' dan isi form dengan informasi produk yang lengkap."
        },
        {
          title: "✏️ Edit Produk",
          content: "Klik ikon edit pada produk untuk mengubah informasi seperti harga atau stok."
        },
        {
          title: "🗑️ Hapus Produk",
          content: "Klik ikon delete untuk menghapus produk. Hati-hati, aksi ini tidak dapat dibatalkan."
        }
      ]
    },
    categories: {
      title: "Bantuan Kategori",
      sections: [
        {
          title: "📁 Organisasi Produk",
          content: "Kategori membantu mengelompokkan produk sejenis untuk memudahkan pencarian."
        },
        {
          title: "🔄 Best Practice",
          content: "Buat kategori yang jelas seperti 'Makanan', 'Minuman', 'Elektronik', dll."
        }
      ]
    },
    laporan: {
      title: "Bantuan Laporan",
      sections: [
        {
          title: "📅 Pilih Periode",
          content: "Pilih jenis periode laporan: Harian, Mingguan, Bulanan, Tahunan, atau Custom Range."
        },
        {
          title: "📊 Analisis Data",
          content: "Lihat trend penjualan, rata-rata transaksi, dan performa bisnis Anda."
        },
        {
          title: "📄 Export Laporan",
          content: "Download laporan dalam format PDF untuk print atau Excel untuk analisis lebih lanjut."
        }
      ]
    }
  };

  const currentHelp = helpContent[currentPage] || {
    title: "Bantuan",
    sections: [{
      title: "Selamat Datang",
      content: "Gunakan menu sidebar untuk navigasi antara fitur-fitur yang tersedia."
    }]
  };

  return (
    <>
      {/* Help Button */}
      <button
        onClick={() => setShowHelp(true)}
        className="fixed bottom-6 right-20 bg-green-500 text-white p-3 rounded-full shadow-lg hover:bg-green-600 z-50 transition-all"
        title="Pusat Bantuan"
      >
        <span className="text-lg">💡</span>
      </button>

      {/* Help Modal */}
      {showHelp && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden">
            {/* Header */}
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-6">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold">{currentHelp.title}</h2>
                <button
                  onClick={() => setShowHelp(false)}
                  className="text-white hover:text-gray-200 text-2xl"
                >
                  ✕
                </button>
              </div>
              <p className="text-blue-100 mt-2">
                Petunjuk penggunaan untuk halaman ini
              </p>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[60vh]">
              <div className="space-y-4">
                {currentHelp.sections.map((section, index) => (
                  <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                    <h3 className="font-semibold text-gray-800 text-lg mb-1">
                      {section.title}
                    </h3>
                    <p className="text-gray-600">
                      {section.content}
                    </p>
                  </div>
                ))}
              </div>

              {/* Quick Tips */}
              <div className="mt-6 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <h4 className="font-semibold text-yellow-800 mb-2">💡 Tips Cepat:</h4>
                <ul className="text-yellow-700 text-sm space-y-1">
                  <li>• Gunakan keyboard shortcut Ctrl+K untuk pencarian cepat</li>
                  <li>• Export laporan secara berkala untuk backup data</li>
                  <li>• Periksa notifikasi stok rendah setiap hari</li>
                </ul>
              </div>
            </div>

            {/* Footer */}
            <div className="border-t border-gray-200 p-4 bg-gray-50">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500">
                  Butuh bantuan lebih? Hubungi admin.
                </span>
                <button
                  onClick={() => setShowHelp(false)}
                  className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600"
                >
                  Mengerti, Terima Kasih!
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default HelpCenter;