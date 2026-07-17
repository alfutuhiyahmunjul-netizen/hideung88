import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Search, X, Check, ShoppingBag, PackageOpen } from 'lucide-react';
import { Product, Category } from '../types';

interface ProductManagementModalProps {
  products: Product[];
  categories: Category[];
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onClose: () => void;
}

const COLOR_PRESETS = [
  { name: 'Amber', class: 'bg-amber-950/20 border-amber-500/40 text-amber-500' },
  { name: 'Yellow', class: 'bg-yellow-950/20 border-yellow-500/40 text-yellow-500' },
  { name: 'Red', class: 'bg-red-950/20 border-red-500/40 text-red-500' },
  { name: 'Orange', class: 'bg-orange-950/20 border-orange-500/40 text-orange-500' },
  { name: 'Coffee', class: 'bg-stone-900 border-stone-500/40 text-stone-300' },
  { name: 'Teal', class: 'bg-teal-950/20 border-teal-500/40 text-teal-500' },
  { name: 'Green', class: 'bg-emerald-950/20 border-emerald-500/40 text-emerald-500' },
  { name: 'Purple', class: 'bg-purple-950/20 border-purple-500/40 text-purple-500' },
  { name: 'Sky Blue', class: 'bg-sky-950/20 border-sky-500/40 text-sky-500' },
];

const ICON_PRESETS = [
  { name: 'Utensils', value: 'Utensils' },
  { name: 'Flame', value: 'Flame' },
  { name: 'Soup', value: 'Soup' },
  { name: 'ChefHat', value: 'ChefHat' },
  { name: 'Coffee', value: 'Coffee' },
  { name: 'CupSoda', value: 'CupSoda' },
  { name: 'Apple', value: 'Apple' },
  { name: 'Cookie', value: 'Cookie' },
  { name: 'FlameKindling', value: 'FlameKindling' },
  { name: 'Sparkles', value: 'Sparkles' },
];

export default function ProductManagementModal({
  products,
  categories,
  onSaveProduct,
  onDeleteProduct,
  onClose,
}: ProductManagementModalProps) {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Form State
  const [isEditing, setIsEditing] = useState(false);
  const [formId, setFormId] = useState<string | null>(null);
  const [formName, setFormName] = useState('');
  const [formPrice, setFormPrice] = useState('');
  const [formCostPrice, setFormCostPrice] = useState('');
  const [formStock, setFormStock] = useState('');
  const [formCategory, setFormCategory] = useState('makanan');
  const [formBarcode, setFormBarcode] = useState('');
  const [formColor, setFormColor] = useState('bg-emerald-950/20 border-emerald-500/40 text-emerald-500');
  const [formIcon, setFormIcon] = useState('Utensils');

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase()) ||
      (p.barcode && p.barcode.includes(search));
    const matchesCategory = selectedCategory === 'all' || p.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleEditClick = (p: Product) => {
    setFormId(p.id);
    setFormName(p.name);
    setFormPrice(String(p.price));
    setFormCostPrice(String(p.costPrice));
    setFormStock(String(p.stock));
    setFormCategory(p.category);
    setFormBarcode(p.barcode || '');
    setFormColor(p.imageColor || COLOR_PRESETS[0].class);
    setFormIcon(p.imageIcon || ICON_PRESETS[0].value);
    setIsEditing(true);
  };

  const handleAddNewClick = () => {
    setFormId(null);
    setFormName('');
    setFormPrice('');
    setFormCostPrice('');
    setFormStock('50');
    setFormCategory('makanan');
    setFormBarcode(String(Math.floor(100000000000 + Math.random() * 900000000000))); // auto-generate fake barcode
    setFormColor(COLOR_PRESETS[6].class); // Green by default
    setFormIcon(ICON_PRESETS[0].value);
    setIsEditing(true);
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formPrice || !formCostPrice || !formStock) {
      alert('Mohon isi semua data wajib!');
      return;
    }

    const savedProduct: Product = {
      id: formId || `p-${Date.now()}`,
      name: formName,
      price: Number(formPrice),
      costPrice: Number(formCostPrice),
      stock: Number(formStock),
      category: formCategory,
      barcode: formBarcode || undefined,
      imageColor: formColor,
      imageIcon: formIcon,
    };

    onSaveProduct(savedProduct);
    setIsEditing(false);
  };

  const handleDeleteClick = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus produk ini dari daftar menu?')) {
      onDeleteProduct(id);
    }
  };

  // Rupiah display
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  return (
    <div className="fixed inset-0 bg-[#09090b]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-[#18181b] border border-border-tech w-full max-w-4xl h-[85vh] flex flex-col overflow-hidden shadow-2xl">
        
        {/* Modal Header */}
        <div className="p-4 border-b border-border-tech flex items-center justify-between bg-surface-tech">
          <div>
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-4 h-4 text-accent-tech" />
              <h3 className="font-mono font-bold text-xs text-white uppercase tracking-wider">
                MENU_INVENTORY_MANAGER
              </h3>
            </div>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5">Edit dan sesuaikan rincian makanan, minuman, stok, serta HPP.</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[#09090b] text-slate-400 border border-transparent hover:border-border-tech transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content body split in two when editing */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Left panel: Product List (Takes full if not editing, half if editing) */}
          <div className={`flex-1 flex flex-col p-4 space-y-3 overflow-y-auto no-scrollbar bg-[#111113] ${isEditing ? 'hidden md:flex md:w-1/2 md:border-r border-border-tech' : 'w-full'}`}>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 justify-between">
              {/* Category selector */}
              <div className="flex gap-1 overflow-x-auto no-scrollbar pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider transition-all whitespace-nowrap border ${
                      selectedCategory === cat.id
                        ? 'bg-accent-tech/15 border-accent-tech text-accent-tech font-bold'
                        : 'bg-surface-tech/40 border-border-tech text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>

              {/* Add New Button */}
              <button
                onClick={handleAddNewClick}
                className="flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-200 text-[#111113] font-mono text-[10px] font-bold uppercase transition-all"
              >
                <Plus className="w-3.5 h-3.5" />
                NEW_ENTRY
              </button>
            </div>

            {/* Search filter */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari menu berdasarkan nama atau barcode..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-2 bg-[#09090b] border border-border-tech text-white text-xs font-mono placeholder-slate-600 focus:border-accent-tech outline-none"
              />
            </div>

            {/* List Results */}
            {filteredProducts.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-12 text-slate-500 border border-dashed border-border-tech bg-surface-tech/10">
                <PackageOpen className="w-8 h-8 stroke-1 mb-2 text-slate-600 animate-pulse" />
                <span className="font-mono text-[10px] text-slate-500">[ INDEX_BUFFER_EMPTY ]</span>
              </div>
            ) : (
              <div className="space-y-2 overflow-y-auto max-h-[50vh] pr-1 no-scrollbar">
                {filteredProducts.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between border border-border-tech bg-[#18181b]/50 hover:bg-[#18181b] p-3 transition-all"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Circle representation */}
                      <div className={`w-8 h-8 rounded-none border flex items-center justify-center text-[10px] font-mono font-bold ${p.imageColor || 'border-border-tech text-slate-400'}`}>
                        {p.name.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <h4 className="font-bold text-white text-xs truncate font-mono uppercase tracking-wide">{p.name}</h4>
                        <div className="flex flex-wrap gap-x-2 text-[9px] text-slate-500 font-mono mt-0.5">
                          <span>SELL: {formatIDR(p.price)}</span>
                          <span className="text-slate-700">|</span>
                          <span>HPP: {formatIDR(p.costPrice)}</span>
                          <span className="text-slate-700">|</span>
                          <span className={p.stock <= 5 ? 'text-amber-500 font-extrabold' : 'text-slate-500'}>
                            STK: {p.stock}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 ml-2">
                      <button
                        onClick={() => handleEditClick(p)}
                        className="p-1.5 bg-[#09090b] hover:bg-surface-tech border border-border-tech text-slate-400 hover:text-accent-tech transition-colors"
                        title="Edit Menu"
                      >
                        <Edit2 className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleDeleteClick(p.id)}
                        className="p-1.5 bg-[#09090b] hover:bg-red-950/20 border border-border-tech text-slate-500 hover:text-red-400 transition-colors"
                        title="Hapus Menu"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Right panel: Editor Form */}
          {isEditing && (
            <div className="w-full md:w-1/2 p-4 bg-[#09090b]/40 border-l border-border-tech overflow-y-auto no-scrollbar flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-border-tech/40 pb-3 mb-4">
                  <h4 className="font-mono font-bold text-xs text-white uppercase tracking-wider">
                    {formId ? 'EDIT_BUFFER_ENTRY' : 'CREATE_BUFFER_ENTRY'}
                  </h4>
                  <button
                    onClick={() => setIsEditing(false)}
                    className="p-1 text-slate-500 hover:text-white md:hidden"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveSubmit} id="entry-form" className="space-y-4 text-xs font-mono">
                  {/* Product Name */}
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      Nama Makanan / Minuman *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Es Teh Lemon..."
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 focus:border-accent-tech outline-none uppercase"
                    />
                  </div>

                  {/* Category selection */}
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      Kategori Menu *
                    </label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 focus:border-accent-tech outline-none uppercase"
                    >
                      {categories
                        .filter((c) => c.id !== 'all')
                        .map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                    </select>
                  </div>

                  {/* Sell Price & Cost Price */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                        Harga Jual (Rp) *
                      </label>
                      <input
                        type="number"
                        required
                        placeholder="Contoh: 15000"
                        value={formPrice}
                        onChange={(e) => setFormPrice(e.target.value)}
                        className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 focus:border-accent-tech outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                        Harga Modal / HPP *
                      </label>
                      <input
                        type="number"
                        required
                        placeholder="Contoh: 7000"
                        value={formCostPrice}
                        onChange={(e) => setFormCostPrice(e.target.value)}
                        className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 focus:border-accent-tech outline-none"
                      />
                    </div>
                  </div>

                  {/* Stock & Barcode */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                        Persediaan Stok *
                      </label>
                      <input
                        type="number"
                        required
                        placeholder="Contoh: 100"
                        value={formStock}
                        onChange={(e) => setFormStock(e.target.value)}
                        className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 focus:border-accent-tech outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                        Kode Barcode
                      </label>
                      <input
                        type="text"
                        placeholder="8991234567..."
                        value={formBarcode}
                        onChange={(e) => setFormBarcode(e.target.value)}
                        className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 focus:border-accent-tech outline-none"
                      />
                    </div>
                  </div>

                  {/* Card Visual Color Customizer */}
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      Warna Desain Kartu Menu
                    </label>
                    <div className="flex flex-wrap gap-1.5 p-2 bg-[#09090b] border border-border-tech">
                      {COLOR_PRESETS.map((color, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setFormColor(color.class)}
                          className={`w-6 h-6 border flex items-center justify-center transition-all ${
                            formColor === color.class ? 'border-accent-tech' : 'border-border-tech'
                          }`}
                          title={color.name}
                        >
                          <div className={`w-3.5 h-3.5 ${color.class.split(' ')[0]}`} />
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Card Visual Icon Customizer */}
                  <div>
                    <label className="block text-[8px] font-bold text-slate-400 uppercase tracking-widest mb-1">
                      Ikon Visual
                    </label>
                    <select
                      value={formIcon}
                      onChange={(e) => setFormIcon(e.target.value)}
                      className="w-full bg-[#09090b] border border-border-tech text-white text-xs px-3 py-2 focus:border-accent-tech outline-none uppercase"
                    >
                      {ICON_PRESETS.map((icon, i) => (
                        <option key={i} value={icon.value}>
                          {icon.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </form>
              </div>

              {/* Form Actions */}
              <div className="flex gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="flex-1 bg-surface-tech border border-border-tech text-slate-400 hover:text-white font-mono text-[10px] font-bold uppercase py-2.5 transition-colors"
                >
                  CANCEL
                </button>
                <button
                  type="submit"
                  form="entry-form"
                  className="flex-1 bg-accent-tech text-[#111113] hover:bg-emerald-400 font-mono text-[10px] font-extrabold uppercase py-2.5 transition-all flex items-center justify-center gap-1"
                >
                  <Check className="w-4 h-4" />
                  SAVE_ENTRY
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-3 border-t border-border-tech bg-surface-tech text-right">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#09090b] border border-border-tech text-slate-400 hover:text-white font-mono text-[10px] font-bold uppercase transition-all"
          >
            DISMISS_MANAGER
          </button>
        </div>

      </div>
    </div>
  );
}
