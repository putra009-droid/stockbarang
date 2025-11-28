import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';

const TourGuide = () => {
  const { currentPage, setCurrentPage } = useApp();
  const [showTour, setShowTour] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  const tourSteps = {
    dashboard: [
      {
        title: "Selamat Datang di Dashboard!",
        content: "Di sini Anda bisa melihat ringkasan bisnis Anda: total penjualan, stok rendah, dan aktivitas terbaru.",
        target: ".stats-grid",
        position: "bottom"
      },
      {
        title: "Monitoring Stok",
        content: "Sistem akan otomatis menampilkan peringatan jika ada produk yang stoknya hampir habis.",
        target: ".low-stock-warning",
        position: "bottom"
      }
    ],
    products: [
      {
        title: "Manajemen Produk",
        content: "Kelola semua produk Anda di sini. Tambah, edit, atau hapus produk dengan mudah.",
        target: ".product-header",
        position: "bottom"
      },
      {
        title: "Pencarian & Filter",
        content: "Gunakan search box untuk mencari produk berdasarkan nama atau SKU. Filter berdasarkan kategori untuk hasil yang lebih spesifik.",
        target: ".search-section",
        position: "bottom"
      },
      {
        title: "Tambah Produk Baru",
        content: "Klik tombol '+ Tambah Produk' untuk menambahkan produk baru ke inventory Anda.",
        target: ".add-product-btn",
        position: "left"
      }
    ],
    categories: [
      {
        title: "Manajemen Kategori",
        content: "Organisasi produk Anda dengan kategori. Membantu dalam pencarian dan laporan.",
        target: ".categories-header",
        position: "bottom"
      }
    ],
    laporan: [
      {
        title: "Analisis & Laporan",
        content: "Lihat performa bisnis Anda dengan berbagai jenis laporan: harian, mingguan, bulanan, atau custom period.",
        target: ".period-selection",
        position: "bottom"
      },
      {
        title: "Export Data",
        content: "Export laporan ke PDF atau Excel untuk presentasi atau arsip.",
        target: ".export-controls",
        position: "bottom"
      }
    ]
  };

  const currentTour = tourSteps[currentPage] || [];

  const nextStep = () => {
    if (currentStep < currentTour.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowTour(false);
      setCurrentStep(0);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (!showTour || currentTour.length === 0) {
    return (
      <button
        onClick={() => setShowTour(true)}
        className="fixed bottom-6 right-6 bg-blue-500 text-white p-3 rounded-full shadow-lg hover:bg-blue-600 z-50"
        title="Bantuan & Petunjuk"
      >
        <span className="text-lg">❓</span>
      </button>
    );
  }

  const step = currentTour[currentStep];

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40" onClick={() => setShowTour(false)} />
      
      {/* Tour Card */}
      <div className="fixed z-50 bg-white rounded-lg shadow-xl max-w-sm p-4 animate-fade-in">
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-bold text-lg text-gray-800">{step.title}</h3>
          <button
            onClick={() => setShowTour(false)}
            className="text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
        </div>
        
        <p className="text-gray-600 mb-4">{step.content}</p>
        
        <div className="flex justify-between items-center">
          <div className="text-sm text-gray-500">
            {currentStep + 1} / {currentTour.length}
          </div>
          
          <div className="flex gap-2">
            {currentStep > 0 && (
              <button
                onClick={prevStep}
                className="px-3 py-1 bg-gray-500 text-white rounded hover:bg-gray-600"
              >
                Sebelumnya
              </button>
            )}
            <button
              onClick={nextStep}
              className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              {currentStep === currentTour.length - 1 ? 'Selesai' : 'Lanjut'}
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default TourGuide;