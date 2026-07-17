import React, { useState, useEffect } from 'react';
import {
  ShoppingBag,
  TrendingUp,
  Settings,
  Search,
  ScanLine,
  Store,
  User,
  LayoutGrid,
  Utensils,
  Coffee,
  Cookie,
  Sparkles,
  Flame,
  ChefHat,
  Apple,
  FlameKindling,
  ShoppingCart,
  X,
  Printer,
  ChevronRight
} from 'lucide-react';

// Imports from our modular components
import { Product, Category, CartItem, Transaction, StoreInfo } from './types';
import { DEFAULT_CATEGORIES, DEFAULT_PRODUCTS } from './data/defaultProducts';
import AndroidFrame from './components/AndroidFrame';
import ProductCard from './components/ProductCard';
import CartSection from './components/CartSection';
import ReceiptModal from './components/ReceiptModal';
import AnalyticsSection from './components/AnalyticsSection';
import ProductManagementModal from './components/ProductManagementModal';

// Icon Map helper
const IconMap: { [key: string]: any } = {
  LayoutGrid,
  Utensils,
  Coffee,
  Cookie,
  Sparkles,
};

export default function App() {
  // --- Persistent States ---
  const [products, setProducts] = useState<Product[]>(() => {
    const local = localStorage.getItem('kp_products_v3');
    return local ? JSON.parse(local) : DEFAULT_PRODUCTS;
  });

  const [transactions, setTransactions] = useState<Transaction[]>(() => {
    const local = localStorage.getItem('kp_transactions_v3');
    return local ? JSON.parse(local) : [];
  });

  const [storeInfo, setStoreInfo] = useState<StoreInfo>(() => {
    const local = localStorage.getItem('kp_store_v3');
    return local
      ? JSON.parse(local)
      : {
          name: 'WARUNG KITA INDONESIA',
          address: 'Jl. Malioboro No. 45, Yogyakarta, DIY',
          phone: '0812-3456-7890',
          headerMessage: 'FAKTUR PEMBAYARAN RESMI',
          footerMessage: 'Barang yang sudah dibeli tidak dapat ditukar atau dikembalikan.',
        };
  });

  const [cashierName, setCashierName] = useState(() => {
    return localStorage.getItem('kp_cashier_v3') || 'Budi Santoso';
  });

  // --- Runtime UI States ---
  const [cart, setCart] = useState<CartItem[]>([]);
  const [currentTab, setCurrentTab] = useState<'pos' | 'analytics' | 'settings'>('pos');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [barcodeInput, setBarcodeInput] = useState('');
  
  // Modals / Overlays
  const [activeReceiptTx, setActiveReceiptTx] = useState<Transaction | null>(null);
  const [isProductManagerOpen, setIsProductManagerOpen] = useState(false);
  
  // Mobile Floating Cart Drawer State (active when in phone frame)
  const [isMobileCartOpen, setIsMobileCartOpen] = useState(false);

  // --- Save to LocalStorage side-effects ---
  useEffect(() => {
    localStorage.setItem('kp_products_v3', JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem('kp_transactions_v3', JSON.stringify(transactions));
  }, [transactions]);

  useEffect(() => {
    localStorage.setItem('kp_store_v3', JSON.stringify(storeInfo));
  }, [storeInfo]);

  useEffect(() => {
    localStorage.setItem('kp_cashier_v3', cashierName);
  }, [cashierName]);

  // --- Synthesized Physical Audio Feedback ---
  const playBeep = (freq = 1400, duration = 0.08) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.04, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch (e) {
      // Audio context may be blocked initially, fails silently
    }
  };

  const playSuccessBeep = () => {
    playBeep(1200, 0.1);
    setTimeout(() => playBeep(1600, 0.15), 100);
  };

  // --- POS Actions ---
  const handleAddToCart = (product: Product) => {
    if (product.stock <= 0) {
      alert('Stok produk habis!');
      return;
    }

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        if (existing.quantity >= product.stock) {
          alert(`Batas stok tercapai! Maksimal: ${product.stock}`);
          return prev;
        }
        playBeep(1400, 0.08); // simple soft tap beep
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      playBeep(1400, 0.08);
      return [...prev, { product, quantity: 1 }];
    });
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    const product = products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      return prev
        .map((item) => {
          if (item.product.id === productId) {
            const nextQty = item.quantity + delta;
            if (nextQty > product.stock) {
              alert(`Batas stok tercapai! Maksimal: ${product.stock}`);
              return item;
            }
            if (nextQty <= 0) return null;
            playBeep(1300, 0.06);
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter(Boolean) as CartItem[];
    });
  };

  const handleRemoveFromCart = (productId: string) => {
    playBeep(800, 0.1);
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleBarcodeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput) return;

    const match = products.find((p) => p.barcode === barcodeInput);
    if (match) {
      handleAddToCart(match);
      playBeep(1600, 0.15); // satisfying scanner feedback beep
      setBarcodeInput('');
    } else {
      playBeep(400, 0.3); // low error buzzer
      alert(`Produk dengan Barcode "${barcodeInput}" tidak ditemukan!`);
    }
  };

  const handleCheckout = (paymentDetails: {
    discount: number;
    tax: number;
    serviceFee: number;
    paymentMethod: 'CASH' | 'QRIS' | 'GOPAY' | 'OVO' | 'DEBIT';
    cashPaid?: number;
    cashChange?: number;
  }) => {
    // Generate Receipt Number (KSP-YYYYMMDD-XXXX)
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const receiptNumber = `KSP-${dateStr}-${randomHex}`;

    // Map cart to final transaction details
    const txItems = cart.map((item) => ({
      productId: item.product.id,
      name: item.product.name,
      price: item.product.price,
      costPrice: item.product.costPrice,
      quantity: item.quantity,
      total: item.product.price * item.quantity,
    }));

    const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);

    const newTransaction: Transaction = {
      id: `tx-${Date.now()}`,
      receiptNumber,
      date: now.toISOString(),
      items: txItems,
      subtotal,
      discount: paymentDetails.discount,
      tax: paymentDetails.tax,
      serviceFee: paymentDetails.serviceFee,
      total: subtotal - paymentDetails.discount + paymentDetails.tax + paymentDetails.serviceFee,
      paymentMethod: paymentDetails.paymentMethod,
      cashPaid: paymentDetails.cashPaid,
      cashChange: paymentDetails.cashChange,
      cashierName,
    };

    // Deduct stocks
    setProducts((prevProducts) => {
      return prevProducts.map((p) => {
        const cartItem = cart.find((item) => item.product.id === p.id);
        if (cartItem) {
          return { ...p, stock: Math.max(0, p.stock - cartItem.quantity) };
        }
        return p;
      });
    });

    // Save transaction
    setTransactions((prev) => [newTransaction, ...prev]);
    setCart([]);
    setIsMobileCartOpen(false);
    playSuccessBeep();

    // Trigger Print Modal Immediately
    setActiveReceiptTx(newTransaction);
  };

  // --- Settings Form actions ---
  const handleResetApp = () => {
    if (
      confirm(
        'PERINGATAN: Apakah Anda yakin ingin menyetel ulang seluruh aplikasi? Ini akan menghapus semua produk buatan sendiri dan riwayat transaksi!'
      )
    ) {
      localStorage.removeItem('kp_products_v3');
      localStorage.removeItem('kp_transactions_v3');
      localStorage.removeItem('kp_store_v3');
      localStorage.removeItem('kp_cashier_v3');
      window.location.reload();
    }
  };

  // Filter Products for display
  const filteredProducts = products.filter((p) => {
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (p.barcode && p.barcode.includes(searchTerm));
    return matchesCategory && matchesSearch;
  });

  return (
    <AndroidFrame>
      <div className="flex flex-col h-full bg-[#111113] relative select-none text-white">
        
        {/* Main Application Toolbar */}
        <div className="bg-surface-tech border-b border-border-tech flex flex-col sm:flex-row items-stretch sm:items-center justify-between px-4 py-2.5 gap-2.5 z-20">
          
          {/* Leftside Info */}
          <div className="flex items-center gap-2">
            <div className="p-2 bg-accent-tech/10 border border-accent-tech/20 rounded-none text-accent-tech">
              <Store className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-mono font-bold text-xs text-white leading-tight uppercase truncate max-w-[180px]">
                {storeInfo.name}
              </h2>
              <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono mt-0.5">
                <User className="w-3 h-3 text-accent-tech" />
                <span>KASIR: <span className="font-bold text-slate-300">{cashierName}</span></span>
              </div>
            </div>
          </div>

          {/* Navigation Controls (POS / Analytics / Settings) */}
          <div className="flex bg-[#09090b] p-1 border border-border-tech rounded-none self-center sm:self-auto">
            <button
              onClick={() => setCurrentTab('pos')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${
                currentTab === 'pos'
                  ? 'bg-accent-tech/15 border border-accent-tech text-accent-tech font-bold'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              KASIR
            </button>
            <button
              onClick={() => setCurrentTab('analytics')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${
                currentTab === 'analytics'
                  ? 'bg-accent-tech/15 border border-accent-tech text-accent-tech font-bold'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" />
              LAPORAN
            </button>
            <button
              onClick={() => setCurrentTab('settings')}
              className={`flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-mono font-bold tracking-wider uppercase transition-all ${
                currentTab === 'settings'
                  ? 'bg-accent-tech/15 border border-accent-tech text-accent-tech font-bold'
                  : 'text-slate-500 hover:text-slate-300'
              }`}
            >
              <Settings className="w-3.5 h-3.5" />
              TOKO
            </button>
          </div>
        </div>

        {/* --- Content Area --- */}
        <div className="flex-1 overflow-hidden">
          {currentTab === 'pos' ? (
            /* POS View - Screen Splitted in Two */
            <div className="h-full flex flex-row">
              
              {/* Product Menu Panel (Left side) */}
              <div className="flex-1 flex flex-col p-4 space-y-4 overflow-y-auto no-scrollbar bg-[#111113]">
                
                {/* Search Bar, Kelola Menu & Scanner Simulators */}
                <div className="flex flex-col md:flex-row gap-2">
                  {/* Text Search */}
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Cari makanan / kode menu..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full bg-[#09090b] border border-border-tech text-white text-xs font-mono pl-10 pr-4 py-2 focus:border-accent-tech outline-none"
                    />
                  </div>

                  {/* Simulated Scanner input */}
                  <form onSubmit={handleBarcodeSubmit} className="relative flex-1 md:max-w-[200px]">
                    <ScanLine className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Simulasi Barcode..."
                      value={barcodeInput}
                      onChange={(e) => setBarcodeInput(e.target.value)}
                      className="w-full bg-[#09090b] border border-border-tech text-white text-xs font-mono pl-10 pr-4 py-2 focus:border-accent-tech outline-none"
                    />
                    {barcodeInput && (
                      <button
                        type="submit"
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 text-[9px] bg-accent-tech text-[#111113] font-mono font-extrabold px-1.5 py-0.5"
                      >
                        Scan
                      </button>
                    )}
                  </form>

                  {/* Back-Office Product config button */}
                  <button
                    onClick={() => {
                      playBeep(1200, 0.05);
                      setIsProductManagerOpen(true);
                    }}
                    className="px-4 py-2 bg-surface-tech border border-border-tech text-white font-mono text-[10px] uppercase font-bold hover:bg-border-tech transition-all flex items-center justify-center gap-1.5"
                  >
                    Kelola Menu
                  </button>
                </div>

                {/* Categories Row */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {DEFAULT_CATEGORIES.map((cat) => {
                    const CatIcon = IconMap[cat.icon] || LayoutGrid;
                    const isSelected = selectedCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        onClick={() => {
                          playBeep(1300, 0.05);
                          setSelectedCategory(cat.id);
                        }}
                        className={`flex items-center gap-1.5 px-4 py-2 text-[10px] font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
                          isSelected
                            ? 'bg-accent-tech/15 border-accent-tech text-accent-tech font-bold'
                            : 'bg-surface-tech/40 border-border-tech text-slate-400 hover:text-white'
                        }`}
                      >
                        <CatIcon className="w-4 h-4" />
                        {cat.name}
                      </button>
                    );
                  })}
                </div>

                {/* Quick Scanner Shortcut Helper Bar */}
                <div className="bg-[#18181b] border border-border-tech p-2.5 text-[10px] font-mono text-slate-400 flex flex-wrap gap-2 items-center justify-between">
                  <span>💡 <strong>TIPS_BARCODE:</strong> Masukkan kode barcode ke kolom simulasi untuk menguji sistem scan:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {products.slice(0, 3).map((p) => {
                      if (!p.barcode) return null;
                      return (
                        <button
                          key={p.id}
                          onClick={() => {
                            setBarcodeInput(p.barcode || '');
                            playBeep(1000, 0.04);
                          }}
                          className="bg-[#09090b] hover:bg-surface-tech border border-border-tech text-slate-300 font-mono text-[9px] px-1.5 py-0.5 font-bold"
                          title={`Klik untuk mengisi barcode ${p.name}`}
                        >
                          {p.name.split(' ')[0]} ({p.barcode.slice(-4)})
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Grid layout of products */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {filteredProducts.map((p) => (
                    <ProductCard
                      key={p.id}
                      product={p}
                      onAddToCart={handleAddToCart}
                    />
                  ))}
                </div>

                {/* Mobile Floating Cart Trigger Button (Visible on mobile/vertical layout only) */}
                <div className="sticky bottom-4 w-full flex justify-center pt-4 md:hidden">
                  <button
                    onClick={() => {
                      playBeep(1500, 0.08);
                      setIsMobileCartOpen(true);
                    }}
                    className="bg-accent-tech hover:bg-emerald-400 text-[#111113] px-6 py-3.5 rounded-none shadow-lg flex items-center gap-2.5 font-mono font-bold text-xs uppercase active:scale-95"
                  >
                    <ShoppingCart className="w-5 h-5" />
                    KERANJANG_BELANJA
                    <span className="bg-[#111113] text-accent-tech rounded-none w-5 h-5 flex items-center justify-center text-xs font-black border border-accent-tech/30">
                      {cart.reduce((acc, item) => acc + item.quantity, 0)}
                    </span>
                  </button>
                </div>

              </div>

              {/* Persistent Cart Section (Desktop / Tablet view) */}
              <div className="hidden md:block w-[360px] h-full">
                <CartSection
                  cart={cart}
                  onUpdateQuantity={handleUpdateCartQuantity}
                  onRemoveFromCart={handleRemoveFromCart}
                  onClearCart={() => setCart([])}
                  onCheckout={handleCheckout}
                />
              </div>

            </div>
          ) : currentTab === 'analytics' ? (
            /* Analytics / Sales Report Tab */
            <AnalyticsSection
              transactions={transactions}
              products={products}
              onSelectTransaction={(tx) => setActiveReceiptTx(tx)}
            />
          ) : (
            /* Settings Tab */
            <div className="p-4 md:p-6 space-y-4 overflow-y-auto h-full bg-[#111113] no-scrollbar text-xs font-mono">
              
              {/* Store Identity Card */}
              <div className="bg-[#18181b] p-5 border border-border-tech space-y-4 max-w-xl mx-auto">
                <div className="flex items-center gap-2.5 border-b border-border-tech/40 pb-3">
                  <Store className="w-4 h-4 text-accent-tech" />
                  <h3 className="font-mono font-bold text-xs text-white uppercase tracking-wider">IDENTITAS_TOKO</h3>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">NAMA TOKO</label>
                    <input
                      type="text"
                      value={storeInfo.name}
                      onChange={(e) => setStoreInfo({ ...storeInfo, name: e.target.value.toUpperCase() })}
                      className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 font-mono focus:border-accent-tech outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">ALAMAT LENGKAP</label>
                    <input
                      type="text"
                      value={storeInfo.address}
                      onChange={(e) => setStoreInfo({ ...storeInfo, address: e.target.value })}
                      className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 font-mono focus:border-accent-tech outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">NO. TELEPON</label>
                    <input
                      type="text"
                      value={storeInfo.phone}
                      onChange={(e) => setStoreInfo({ ...storeInfo, phone: e.target.value })}
                      className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 font-mono focus:border-accent-tech outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Printer / Cashier settings */}
              <div className="bg-[#18181b] p-5 border border-border-tech space-y-4 max-w-xl mx-auto">
                <div className="flex items-center gap-2.5 border-b border-border-tech/40 pb-3">
                  <User className="w-4 h-4 text-accent-tech" />
                  <h3 className="font-mono font-bold text-xs text-white uppercase tracking-wider">PETUGAS_KASIR</h3>
                </div>

                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">NAMA PETUGAS SAAT INI</label>
                  <input
                    type="text"
                    value={cashierName}
                    onChange={(e) => setCashierName(e.target.value)}
                    className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 font-mono focus:border-accent-tech outline-none"
                  />
                </div>
              </div>

              {/* Custom Receipt messages */}
              <div className="bg-[#18181b] p-5 border border-border-tech space-y-4 max-w-xl mx-auto">
                <div className="flex items-center gap-2.5 border-b border-border-tech/40 pb-3">
                  <Printer className="w-4 h-4 text-accent-tech" />
                  <h3 className="font-mono font-bold text-xs text-white uppercase tracking-wider">PESAN_STRUK</h3>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">PESAN HEADER STRUK</label>
                    <input
                      type="text"
                      value={storeInfo.headerMessage}
                      onChange={(e) => setStoreInfo({ ...storeInfo, headerMessage: e.target.value.toUpperCase() })}
                      className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 font-mono focus:border-accent-tech outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">PESAN KAKI STRUK (FOOTER)</label>
                    <textarea
                      value={storeInfo.footerMessage}
                      onChange={(e) => setStoreInfo({ ...storeInfo, footerMessage: e.target.value })}
                      rows={2}
                      className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 font-mono focus:border-accent-tech outline-none resize-none"
                    />
                  </div>
                </div>
              </div>

              {/* Maintenance & Reset Actions */}
              <div className="bg-red-950/20 p-5 border border-red-500/30 space-y-4 max-w-xl mx-auto text-red-300">
                <h3 className="font-mono font-bold text-xs text-red-400 uppercase tracking-wider">🛠️ SYSTEM_RESET</h3>
                <p className="text-[10px] text-red-300/80 leading-relaxed font-mono">
                  Menghapus semua menu makanan yang Anda tambahkan sendiri serta menyetel ulang log omzet penjualan kembali ke nol. Gunakan opsi ini jika ingin memulai transaksi baru.
                </p>
                <button
                  type="button"
                  onClick={handleResetApp}
                  className="bg-red-600 hover:bg-red-700 text-white font-mono font-bold py-2 px-4 text-[10px] uppercase transition-all"
                >
                  SETEL_ULANG_DATA
                </button>
              </div>

            </div>
          )}
        </div>

        {/* --- Dynamic Modals --- */}

        {/* 1. Thermal Receipt Print Modal */}
        {activeReceiptTx && (
          <ReceiptModal
            transaction={activeReceiptTx}
            storeInfo={storeInfo}
            onClose={() => setActiveReceiptTx(null)}
          />
        )}

        {/* 2. Back-Office Product Management Panel */}
        {isProductManagerOpen && (
          <ProductManagementModal
            products={products}
            categories={DEFAULT_CATEGORIES}
            onSaveProduct={(savedProd) => {
              setProducts((prev) => {
                const exists = prev.some((x) => x.id === savedProd.id);
                if (exists) {
                  return prev.map((x) => (x.id === savedProd.id ? savedProd : x));
                }
                return [...prev, savedProd];
              });
              playSuccessBeep();
            }}
            onDeleteProduct={(deletedId) => {
              setProducts((prev) => prev.filter((x) => x.id !== deletedId));
              setCart((prev) => prev.filter((x) => x.product.id !== deletedId));
              playBeep(600, 0.2);
            }}
            onClose={() => setIsProductManagerOpen(false)}
          />
        )}

        {/* 3. Mobile Cart Drawer Panel (Sliding sheet for smaller/phone screens) */}
        {isMobileCartOpen && (
          <div className="fixed inset-0 bg-[#09090b]/80 backdrop-blur-xs z-50 flex flex-col justify-end md:hidden animate-fadeIn">
            <div className="bg-[#18181b] border-t border-border-tech max-h-[85vh] flex flex-col overflow-hidden relative">
              {/* Drawer Close strip */}
              <div className="p-3 border-b border-border-tech bg-surface-tech flex items-center justify-between">
                <h4 className="font-mono font-bold text-xs text-white uppercase tracking-wider">DRAWER_CHECKOUT</h4>
                <button
                  onClick={() => setIsMobileCartOpen(false)}
                  className="p-1.5 bg-[#09090b] hover:bg-surface-tech border border-border-tech text-slate-400 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="overflow-y-auto flex-1">
                <CartSection
                  cart={cart}
                  onUpdateQuantity={handleUpdateCartQuantity}
                  onRemoveFromCart={handleRemoveFromCart}
                  onClearCart={() => {
                    setCart([]);
                    setIsMobileCartOpen(false);
                  }}
                  onCheckout={handleCheckout}
                />
              </div>
            </div>
          </div>
        )}

      </div>
    </AndroidFrame>
  );
}
