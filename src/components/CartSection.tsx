import React, { useState } from 'react';
import { ShoppingCart, Trash2, Plus, Minus, Percent, CreditCard, QrCode, Banknote, DollarSign } from 'lucide-react';
import { CartItem, Product } from '../types';

interface CartSectionProps {
  cart: CartItem[];
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveFromCart: (productId: string) => void;
  onClearCart: () => void;
  onCheckout: (paymentDetails: {
    discount: number;
    tax: number;
    serviceFee: number;
    paymentMethod: 'CASH' | 'QRIS' | 'GOPAY' | 'OVO' | 'DEBIT';
    cashPaid?: number;
    cashChange?: number;
  }) => void;
}

export default function CartSection({
  cart,
  onUpdateQuantity,
  onRemoveFromCart,
  onClearCart,
  onCheckout,
}: CartSectionProps) {
  const [discountPercent, setDiscountPercent] = useState<number>(0);
  const [serviceFee, setServiceFee] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'QRIS' | 'GOPAY' | 'OVO' | 'DEBIT'>('CASH');
  const [cashPaid, setCashPaid] = useState<string>('');

  // Math variables
  const subtotal = cart.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const discountNominal = Math.round(subtotal * (discountPercent / 100));
  const taxNominal = Math.round((subtotal - discountNominal) * 0.11); // PPN 11% in Indonesia
  const total = Math.max(0, subtotal - discountNominal + taxNominal + serviceFee);

  // Cash calculation
  const parsedCashPaid = parseFloat(cashPaid) || 0;
  const cashChange = parsedCashPaid >= total ? parsedCashPaid - total : 0;

  // Indonesian Rupiah formatter
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  // Quick cash payment helpers
  const handleQuickCash = (amount: number) => {
    setCashPaid(String(amount));
  };

  const handleExactCash = () => {
    setCashPaid(String(total));
  };

  const handleSubmitCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    if (paymentMethod === 'CASH' && parsedCashPaid < total) {
      alert('Uang pembayaran tunai kurang!');
      return;
    }

    onCheckout({
      discount: discountNominal,
      tax: taxNominal,
      serviceFee,
      paymentMethod,
      cashPaid: paymentMethod === 'CASH' ? parsedCashPaid : undefined,
      cashChange: paymentMethod === 'CASH' ? cashChange : undefined,
    });

    // Reset local cart settings
    setDiscountPercent(0);
    setServiceFee(0);
    setCashPaid('');
  };

  return (
    <div className="bg-[#09090b] h-full flex flex-col border-l border-border-tech">
      {/* Header */}
      <div className="p-4 border-b border-border-tech flex items-center justify-between bg-surface-tech">
        <div className="flex flex-col">
          <span className="font-mono text-[8px] uppercase tracking-widest text-slate-500">Queue Term: 001</span>
          <div className="flex items-center gap-2 mt-0.5">
            <h2 className="font-mono text-[11px] font-bold text-white tracking-wider uppercase">CURRENT_TRANSACTION</h2>
            <span className="bg-accent-tech/10 border border-accent-tech/30 text-accent-tech text-[9px] font-mono font-bold px-1.5 py-0.2 rounded">
              {cart.reduce((acc, item) => acc + item.quantity, 0)} items
            </span>
          </div>
        </div>
        {cart.length > 0 && (
          <button
            onClick={onClearCart}
            className="text-[10px] font-mono font-bold text-red-400 hover:text-red-300 hover:bg-red-950/40 border border-red-900/40 px-2 py-1 transition-colors flex items-center gap-1 uppercase"
          >
            <Trash2 className="w-3 h-3" />
            CLEAR
          </button>
        )}
      </div>

      {/* Cart Item List */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2.5 no-scrollbar min-h-[180px]">
        {cart.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center p-6 border border-dashed border-border-tech m-1 bg-surface-tech/10">
            <ShoppingCart className="w-8 h-8 stroke-1 text-slate-700 mb-2 animate-pulse" />
            <span className="font-mono text-[10px] text-accent-tech tracking-widest uppercase">[ TERMINAL READY ]</span>
            <p className="font-mono text-[10px] text-slate-500 mt-2">Waiting for input buffer...</p>
          </div>
        ) : (
          cart.map((item) => (
            <div
              key={item.product.id}
              className="flex items-center justify-between border border-border-tech p-3 bg-surface-tech/30 hover:bg-surface-tech/60 transition-colors"
            >
              <div className="flex-1 min-w-0 pr-3">
                <h4 className="font-bold text-white text-xs truncate leading-tight">
                  {item.product.name}
                </h4>
                <p className="text-[10px] text-slate-500 font-mono mt-1">
                  {formatIDR(item.product.price)} &times; {item.quantity}
                </p>
              </div>

              {/* Quantity Controls */}
              <div className="flex items-center gap-2">
                <div className="flex items-center bg-[#09090b] border border-border-tech p-0.5">
                  <button
                    onClick={() => onUpdateQuantity(item.product.id, -1)}
                    className="p-1 text-slate-400 hover:text-accent-tech hover:bg-surface-tech rounded transition-colors"
                  >
                    <Minus className="w-3 h-3" />
                  </button>
                  <span className="w-6 text-center text-[10px] font-bold text-white font-mono">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => onUpdateQuantity(item.product.id, 1)}
                    className="p-1 text-slate-400 hover:text-accent-tech hover:bg-surface-tech rounded transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                  </button>
                </div>

                <button
                  onClick={() => onRemoveFromCart(item.product.id)}
                  className="p-1.5 text-slate-500 hover:text-red-400 hover:bg-red-950/20 border border-transparent hover:border-red-900/30 transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Cart Summary Form */}
      <div className="border-t border-border-tech p-4 bg-surface-tech space-y-4">
        {/* Quick adjustments */}
        <div className="grid grid-cols-2 gap-2">
          {/* Discount adjuster */}
          <div>
            <label className="block text-[8px] text-slate-400 font-mono uppercase tracking-wider mb-1 flex items-center gap-1">
              <Percent className="w-3 h-3 text-slate-500" /> DISCOUNT_PCT
            </label>
            <select
              value={discountPercent}
              onChange={(e) => setDiscountPercent(Number(e.target.value))}
              disabled={cart.length === 0}
              className="w-full bg-[#09090b] border border-border-tech text-white text-[11px] font-mono p-1.5 focus:border-accent-tech focus:ring-0 outline-none uppercase"
            >
              <option value="0">0% (NONE)</option>
              <option value="5">5%</option>
              <option value="10">10%</option>
              <option value="15">15%</option>
              <option value="20">20%</option>
              <option value="50">50% (PROMO)</option>
            </select>
          </div>

          {/* Service Fee */}
          <div>
            <label className="block text-[8px] text-slate-400 font-mono uppercase tracking-wider mb-1 flex items-center gap-1">
              <CreditCard className="w-3 h-3 text-slate-500" /> SERVICE_FEE
            </label>
            <select
              value={serviceFee}
              onChange={(e) => setServiceFee(Number(e.target.value))}
              disabled={cart.length === 0}
              className="w-full bg-[#09090b] border border-border-tech text-white text-[11px] font-mono p-1.5 focus:border-accent-tech focus:ring-0 outline-none uppercase"
            >
              <option value="0">Rp 0 (NONE)</option>
              <option value="2000">Rp 2k</option>
              <option value="3000">Rp 3k</option>
              <option value="5000">Rp 5k</option>
              <option value="10000">Rp 10k</option>
            </select>
          </div>
        </div>

        {/* Pricing Rows */}
        <div className="space-y-1.5 text-[11px] border-b border-border-tech pb-3">
          <div className="flex justify-between text-slate-400 font-mono">
            <span>SUBTOTAL</span>
            <span>{formatIDR(subtotal)}</span>
          </div>
          {discountNominal > 0 && (
            <div className="flex justify-between text-amber-500 font-mono font-bold">
              <span>DISC_NOMINAL ({discountPercent}%)</span>
              <span>-{formatIDR(discountNominal)}</span>
            </div>
          )}
          <div className="flex justify-between text-slate-400 font-mono">
            <span>TAX_PPN_11</span>
            <span>{formatIDR(taxNominal)}</span>
          </div>
          {serviceFee > 0 && (
            <div className="flex justify-between text-slate-400 font-mono">
              <span>SVC_CHARGES</span>
              <span>{formatIDR(serviceFee)}</span>
            </div>
          )}
          <div className="flex justify-between text-accent-tech font-mono font-bold text-sm md:text-base pt-2.5 border-t border-border-tech">
            <span>TOTAL_DUE</span>
            <span>{formatIDR(total)}</span>
          </div>
        </div>

        {/* Payment options */}
        <form onSubmit={handleSubmitCheckout} className="space-y-3.5">
          <div className="space-y-1.5">
            <span className="block text-[8px] text-slate-400 font-mono uppercase tracking-wider">
              PAYMENT_METHOD
            </span>
            <div className="grid grid-cols-5 gap-1">
              {[
                { id: 'CASH', label: 'CASH' },
                { id: 'QRIS', label: 'QRIS' },
                { id: 'GOPAY', label: 'GPY' },
                { id: 'OVO', label: 'OVO' },
                { id: 'DEBIT', label: 'DEB' },
              ].map((m) => {
                const isSelected = paymentMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPaymentMethod(m.id as any)}
                    disabled={cart.length === 0}
                    className={`h-8 border text-[10px] font-mono tracking-tight flex items-center justify-center transition-all duration-150 ${
                      isSelected
                        ? 'border-accent-tech bg-accent-tech/10 text-accent-tech font-bold'
                        : 'border-border-tech bg-[#09090b] text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {m.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cash Input section if CASH is selected */}
          {paymentMethod === 'CASH' && cart.length > 0 && (
            <div className="space-y-2 bg-accent-tech/5 p-2.5 border border-accent-tech/20 animate-fadeIn">
              <div className="flex items-center gap-2">
                <span className="text-[9px] text-slate-400 font-mono uppercase block">
                  CASH_INPUT:
                </span>
                <input
                  type="number"
                  required
                  placeholder="0.00"
                  value={cashPaid}
                  onChange={(e) => setCashPaid(e.target.value)}
                  className="flex-1 bg-[#09090b] border border-accent-tech/30 text-white font-mono text-xs px-2 py-1 focus:border-accent-tech outline-none"
                />
              </div>

              {/* Quick cash buttons */}
              <div className="flex flex-wrap gap-1">
                <button
                  type="button"
                  onClick={handleExactCash}
                  className="bg-surface-tech border border-border-tech text-[9px] font-mono text-slate-400 px-1.5 py-0.5 hover:border-accent-tech hover:text-white transition-colors"
                >
                  EXACT_PAS
                </button>
                {[10000, 20000, 50000, 100000].map((val) => {
                  if (val >= total) {
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => handleQuickCash(val)}
                        className="bg-surface-tech border border-border-tech text-[9px] font-mono text-slate-400 px-1.5 py-0.5 hover:border-accent-tech hover:text-white transition-colors"
                      >
                        {val >= 1000 ? `${val / 1000}k` : val}
                      </button>
                    );
                  }
                  return null;
                })}
              </div>

              {/* Kembalian */}
              {parsedCashPaid > 0 && (
                <div className="flex justify-between items-center text-[10px] font-mono pt-1.5 border-t border-border-tech/40">
                  <span className="text-slate-400">CASH_CHANGE:</span>
                  <span className={`font-bold ${cashChange > 0 ? 'text-accent-tech' : 'text-red-500'}`}>
                    {cashChange > 0 ? formatIDR(cashChange) : 'INSUFFICIENT_FUNDS'}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Checkout Button */}
          <button
            type="submit"
            disabled={cart.length === 0 || (paymentMethod === 'CASH' && parsedCashPaid < total)}
            className={`w-full text-xs font-syne font-black uppercase py-3.5 tracking-wider transition-all active:scale-98 ${
              cart.length === 0
                ? 'bg-border-tech text-slate-600 border border-dashed border-slate-800 cursor-not-allowed'
                : paymentMethod === 'CASH' && parsedCashPaid < total
                ? 'bg-amber-950/20 text-amber-500 border border-amber-900/30 font-mono text-[10px] cursor-not-allowed'
                : 'bg-accent-tech text-[#111113] hover:bg-emerald-400'
            }`}
          >
            {paymentMethod === 'CASH' && parsedCashPaid < total ? 'AWAITING_FUNDS...' : 'COMMIT_TRANSACTION'}
          </button>
        </form>
      </div>
    </div>
  );
}
