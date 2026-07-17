import React, { useState } from 'react';
import { TrendingUp, Award, DollarSign, Receipt, CreditCard, ArrowUpRight, Search, Eye } from 'lucide-react';
import { Transaction, Product } from '../types';

interface AnalyticsSectionProps {
  transactions: Transaction[];
  products: Product[];
  onSelectTransaction: (tx: Transaction) => void;
}

export default function AnalyticsSection({
  transactions,
  products,
  onSelectTransaction,
}: AnalyticsSectionProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [paymentFilter, setPaymentFilter] = useState<'ALL' | 'CASH' | 'QRIS' | 'GOPAY' | 'OVO' | 'DEBIT'>('ALL');

  // IDR Currency Formatter
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  // Math Calculations
  const totalRevenue = transactions.reduce((acc, tx) => acc + tx.total, 0);
  
  // Laba bersih = Total (Price - CostPrice) for each item in each transaction
  const totalProfit = transactions.reduce((acc, tx) => {
    const txProfit = tx.items.reduce((sum, item) => {
      const profitPerUnit = item.price - item.costPrice;
      return sum + (profitPerUnit * item.quantity);
    }, 0);
    return acc + txProfit;
  }, 0);

  const totalTransactions = transactions.length;
  const averageBasket = totalTransactions > 0 ? Math.round(totalRevenue / totalTransactions) : 0;

  // Top Selling Products Calculation
  const productSalesMap: { [key: string]: { name: string; qty: number; revenue: number } } = {};
  transactions.forEach((tx) => {
    tx.items.forEach((item) => {
      if (!productSalesMap[item.productId]) {
        productSalesMap[item.productId] = { name: item.name, qty: 0, revenue: 0 };
      }
      productSalesMap[item.productId].qty += item.quantity;
      productSalesMap[item.productId].revenue += item.total;
    });
  });

  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // Payment Breakdown
  const paymentMethodCount = transactions.reduce((acc, tx) => {
    acc[tx.paymentMethod] = (acc[tx.paymentMethod] || 0) + tx.total;
    return acc;
  }, {} as { [key: string]: number });

  // Filtered Transactions
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch = tx.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.cashierName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPayment = paymentFilter === 'ALL' || tx.paymentMethod === paymentFilter;
    return matchesSearch && matchesPayment;
  });

  return (
    <div className="p-4 md:p-6 space-y-6 overflow-y-auto h-full bg-[#111113] no-scrollbar">
      {/* Upper Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Revenue Card */}
        <div className="bg-[#18181b] p-4 border border-border-tech flex items-center gap-3">
          <div className="p-3 bg-accent-tech/5 border border-accent-tech/20 text-accent-tech">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[8px] text-slate-500 font-mono uppercase tracking-widest block">OMSET_KOTOR</span>
            <span className="text-xs md:text-sm font-bold text-white font-mono">{formatIDR(totalRevenue)}</span>
          </div>
        </div>

        {/* Net Profit Card */}
        <div className="bg-[#18181b] p-4 border border-border-tech flex items-center gap-3">
          <div className="p-3 bg-blue-950/20 border border-blue-900/30 text-blue-400">
            <DollarSign className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[8px] text-slate-500 font-mono uppercase tracking-widest block">LABA_BERSIH</span>
            <span className="text-xs md:text-sm font-bold text-accent-tech font-mono">{formatIDR(totalProfit)}</span>
          </div>
        </div>

        {/* Transaction Volume */}
        <div className="bg-[#18181b] p-4 border border-border-tech flex items-center gap-3">
          <div className="p-3 bg-purple-950/20 border border-purple-900/30 text-purple-400">
            <Receipt className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[8px] text-slate-500 font-mono uppercase tracking-widest block">TRANSAKSI</span>
            <span className="text-xs md:text-sm font-bold text-white font-mono">{totalTransactions} kali</span>
          </div>
        </div>

        {/* Average Basket Size */}
        <div className="bg-[#18181b] p-4 border border-border-tech flex items-center gap-3">
          <div className="p-3 bg-amber-950/20 border border-amber-900/30 text-amber-500">
            <ArrowUpRight className="w-4 h-4" />
          </div>
          <div>
            <span className="text-[8px] text-slate-500 font-mono uppercase tracking-widest block">RATA_BELANJA</span>
            <span className="text-xs md:text-sm font-bold text-white font-mono">{formatIDR(averageBasket)}</span>
          </div>
        </div>
      </div>

      {/* Charts & Graphs Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Top Products Chart (Tailwind Styled) */}
        <div className="bg-[#18181b] p-5 border border-border-tech lg:col-span-2">
          <div className="flex items-center gap-2 mb-4 border-b border-border-tech/40 pb-2">
            <Award className="w-4 h-4 text-amber-500" />
            <h3 className="font-mono font-bold text-white text-xs uppercase tracking-wider">TOP_5_BEST_SELLERS</h3>
          </div>
          
          {topProducts.length === 0 ? (
            <div className="h-44 flex items-center justify-center font-mono text-[10px] text-slate-500 border border-dashed border-border-tech bg-[#09090b]/20">
              [ NO_SALES_LOG_REGISTERED ]
            </div>
          ) : (
            <div className="space-y-4">
              {topProducts.map((p, i) => {
                const maxQty = Math.max(...topProducts.map(x => x.qty));
                const percentage = maxQty > 0 ? (p.qty / maxQty) * 100 : 0;
                return (
                  <div key={i} className="space-y-1.5">
                    <div className="flex justify-between text-[11px] font-mono">
                      <span className="text-slate-300 font-semibold">{p.name}</span>
                      <span className="text-accent-tech font-bold">{p.qty} porsi <span className="text-slate-500 font-normal">({formatIDR(p.revenue)})</span></span>
                    </div>
                    {/* Visual Bar representation */}
                    <div className="w-full bg-[#09090b] h-2.5 border border-border-tech overflow-hidden">
                      <div
                        className="bg-accent-tech h-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Payment Share */}
        <div className="bg-[#18181b] p-5 border border-border-tech flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4 border-b border-border-tech/40 pb-2">
              <CreditCard className="w-4 h-4 text-slate-400" />
              <h3 className="font-mono font-bold text-white text-xs uppercase tracking-wider">PAYMENT_BREAKDOWN</h3>
            </div>

            {totalRevenue === 0 ? (
              <div className="h-40 flex items-center justify-center font-mono text-[10px] text-slate-500 border border-dashed border-border-tech bg-[#09090b]/20">
                [ NO_REVENUE_METADATA ]
              </div>
            ) : (
              <div className="space-y-2">
                {['CASH', 'QRIS', 'GOPAY', 'OVO', 'DEBIT'].map((method) => {
                  const nominal = paymentMethodCount[method] || 0;
                  const ratio = totalRevenue > 0 ? (nominal / totalRevenue) * 100 : 0;
                  if (nominal === 0) return null;
                  return (
                    <div key={method} className="flex items-center justify-between text-[11px] font-mono p-2.5 bg-[#09090b] border border-border-tech">
                      <span className="font-bold text-slate-400">{method}</span>
                      <div className="text-right">
                        <span className="font-black text-white">{formatIDR(nominal)}</span>
                        <span className="text-[9px] text-slate-500 block">{ratio.toFixed(1)}% share</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Transaction History Log */}
      <div className="bg-[#18181b] p-5 border border-border-tech">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4 pb-2 border-b border-border-tech/40">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-accent-tech" />
            <h3 className="font-mono font-bold text-white text-xs uppercase tracking-wider">SALES_RECORD_INDEX</h3>
          </div>

          <div className="flex flex-wrap gap-2 items-center">
            {/* Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                placeholder="Cari kode struk / kasir..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1 bg-[#09090b] border border-border-tech text-white text-[11px] font-mono focus:border-accent-tech outline-none"
              />
            </div>

            {/* Payment Filter */}
            <select
              value={paymentFilter}
              onChange={(e) => setPaymentFilter(e.target.value as any)}
              className="px-2 py-1 bg-[#09090b] border border-border-tech text-white text-[11px] font-mono focus:border-accent-tech outline-none uppercase"
            >
              <option value="ALL">ALL_METHODS</option>
              <option value="CASH">TUNAI / CASH</option>
              <option value="QRIS">QRIS</option>
              <option value="GOPAY">GOPAY</option>
              <option value="OVO">OVO</option>
              <option value="DEBIT">DEBIT</option>
            </select>
          </div>
        </div>

        {/* Table representation */}
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-8 font-mono text-[10px] text-slate-500">
            [ NO_RECORDS_MATCH_FILTER ]
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#09090b] text-slate-400 uppercase tracking-wider font-bold text-[9px] font-mono border-b border-border-tech">
                  <th className="py-2.5 px-3">No. Struk</th>
                  <th className="py-2.5 px-3">Tanggal / Waktu</th>
                  <th className="py-2.5 px-3">Menu Dibeli</th>
                  <th className="py-2.5 px-3">Metode</th>
                  <th className="py-2.5 px-3 text-right">Total Akhir</th>
                  <th className="py-2.5 px-3 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-tech/40">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-[#09090b]/40 transition-colors">
                    <td className="py-3 px-3 font-mono font-bold text-white">
                      {tx.receiptNumber}
                    </td>
                    <td className="py-3 px-3 text-slate-400 font-mono text-[10px]">
                      {new Date(tx.date).toLocaleDateString('id-ID')} {new Date(tx.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-3 px-3 text-slate-300 truncate max-w-[150px] font-mono text-[11px]">
                      {tx.items.map((it) => `${it.name} (${it.quantity})`).join(', ')}
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-wide uppercase ${
                        tx.paymentMethod === 'CASH'
                          ? 'bg-accent-tech/5 text-accent-tech border border-accent-tech/20'
                          : tx.paymentMethod === 'QRIS'
                          ? 'bg-purple-950/20 text-purple-400 border border-purple-900/30'
                          : 'bg-blue-950/20 text-blue-400 border border-blue-900/30'
                      }`}>
                        {tx.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-bold text-accent-tech font-mono">
                      {formatIDR(tx.total)}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <button
                        onClick={() => onSelectTransaction(tx)}
                        className="px-2 py-1 bg-[#09090b] hover:bg-surface-tech border border-border-tech text-slate-300 hover:text-accent-tech font-mono text-[9px] uppercase transition-colors inline-flex items-center gap-1 font-bold"
                        title="Lihat Struk"
                      >
                        <Eye className="w-3 h-3" />
                        PRINT_STK
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
