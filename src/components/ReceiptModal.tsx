import React, { useState } from 'react';
import { X, Printer, Share2, Check, Download } from 'lucide-react';
import { Transaction, StoreInfo } from '../types';

interface ReceiptModalProps {
  transaction: Transaction | null;
  storeInfo: StoreInfo;
  onClose: () => void;
}

export default function ReceiptModal({ transaction, storeInfo, onClose }: ReceiptModalProps) {
  const [isPrinting, setIsPrinting] = useState(false);
  const [isPrinted, setIsPrinted] = useState(false);

  if (!transaction) return null;

  // Formatting helpers
  const formatIDR = (num: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(num);
  };

  const handlePrint = () => {
    setIsPrinting(true);
    // Simulate thermal printer sound and delay
    const audio = new Audio('https://assets.mixkit.co/active_storage/sfx/1601/1601-84.wav'); // simple clicking/whirring sfx
    audio.volume = 0.2;
    audio.play().catch(() => {});

    setTimeout(() => {
      setIsPrinting(false);
      setIsPrinted(true);
      setTimeout(() => setIsPrinted(false), 3000);
    }, 2500);
  };

  return (
    <div className="fixed inset-0 bg-[#09090b]/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
      <div className="bg-[#18181b] border border-border-tech w-full max-w-sm flex flex-col overflow-hidden shadow-2xl relative max-h-[90vh]">
        
        {/* Header Options */}
        <div className="p-4 border-b border-border-tech flex items-center justify-between bg-surface-tech">
          <h3 className="font-mono font-bold text-xs text-white uppercase tracking-wider">PRINT_RECEIPT_BUFFER</h3>
          <button
            onClick={onClose}
            className="p-1 hover:bg-[#09090b] text-slate-400 border border-transparent hover:border-border-tech transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Receipt Container */}
        <div className="flex-1 overflow-y-auto p-6 bg-[#09090b] flex flex-col items-center">
          {/* Paper roll representation */}
          <div className="w-full max-w-xs bg-white p-5 border-t-[8px] border-accent-tech shadow-md relative rounded-none text-[#111113]">
            
            {/* Store Information */}
            <div className="text-center space-y-1 border-b border-dashed border-slate-300 pb-3">
              <h2 className="font-mono font-black text-sm tracking-tight text-[#111113] uppercase leading-tight">
                {storeInfo.name}
              </h2>
              <p className="text-[9px] font-mono text-[#55555e] leading-tight">{storeInfo.address}</p>
              <p className="text-[9px] font-mono text-[#55555e]">TELP: {storeInfo.phone}</p>
            </div>

            {/* Transaction Metadata */}
            <div className="py-2.5 text-[9px] font-mono text-[#222228] space-y-1 border-b border-dashed border-slate-300">
              <div className="flex justify-between">
                <span>RECEIPT:</span>
                <span className="font-bold">{transaction.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span>DATETIME:</span>
                <span>
                  {new Date(transaction.date).toLocaleString('id-ID', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </span>
              </div>
              <div className="flex justify-between">
                <span>CASHIER:</span>
                <span className="font-bold uppercase">{transaction.cashierName}</span>
              </div>
            </div>

            {/* List of purchased items */}
            <div className="py-2.5 text-[10px] font-mono text-[#111113] space-y-2 border-b border-dashed border-slate-300">
              {transaction.items.map((item, index) => (
                <div key={index} className="space-y-0.5">
                  <div className="flex justify-between font-bold">
                    <span className="truncate max-w-[170px] uppercase">{item.name}</span>
                    <span>{formatIDR(item.total)}</span>
                  </div>
                  <div className="flex justify-between text-[9px] text-[#55555e]">
                    <span>
                      {item.quantity} &times; {formatIDR(item.price)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Calculation Breakdown */}
            <div className="py-2.5 text-[10px] font-mono text-[#111113] space-y-1 border-b border-dashed border-slate-300">
              <div className="flex justify-between text-[#55555e]">
                <span>SUBTOTAL</span>
                <span>{formatIDR(transaction.subtotal)}</span>
              </div>
              {transaction.discount > 0 && (
                <div className="flex justify-between text-[#111113] font-bold">
                  <span>DISCOUNT</span>
                  <span>-{formatIDR(transaction.discount)}</span>
                </div>
              )}
              {transaction.tax > 0 && (
                <div className="flex justify-between text-[#55555e]">
                  <span>TAX_PPN_11</span>
                  <span>{formatIDR(transaction.tax)}</span>
                </div>
              )}
              {transaction.serviceFee > 0 && (
                <div className="flex justify-between text-[#55555e]">
                  <span>SVC_CHARGES</span>
                  <span>{formatIDR(transaction.serviceFee)}</span>
                </div>
              )}
              <div className="flex justify-between font-black text-[11px] text-[#111113] pt-1.5 border-t border-dotted border-slate-200">
                <span>TOTAL_DUE</span>
                <span>{formatIDR(transaction.total)}</span>
              </div>
            </div>

            {/* Payment Info */}
            <div className="py-2.5 text-[10px] font-mono text-[#111113] space-y-1">
              <div className="flex justify-between font-bold">
                <span>PAY_METHOD:</span>
                <span className="uppercase">{transaction.paymentMethod}</span>
              </div>
              
              {transaction.paymentMethod === 'CASH' ? (
                <>
                  <div className="flex justify-between text-[#55555e] text-[9px]">
                    <span>CASH_PAID:</span>
                    <span>{formatIDR(transaction.cashPaid || 0)}</span>
                  </div>
                  <div className="flex justify-between font-bold">
                    <span>CHANGE:</span>
                    <span>{formatIDR(transaction.cashChange || 0)}</span>
                  </div>
                </>
              ) : transaction.paymentMethod === 'QRIS' ? (
                /* Interactive simulated QRIS code inside receipt */
                <div className="pt-2 flex flex-col items-center justify-center space-y-1 bg-slate-50 p-2 border border-slate-200">
                  <span className="text-[7px] font-mono font-bold tracking-widest text-white bg-[#111113] px-1 py-0.5 rounded uppercase">
                    QRIS LUNAS
                  </span>
                  {/* Fake QRIS QR representation */}
                  <div className="w-20 h-20 bg-white p-1 border border-slate-300 flex flex-wrap content-center justify-center relative">
                    <div className="grid grid-cols-4 gap-1 w-full h-full p-0.5 opacity-90">
                      {Array.from({ length: 16 }).map((_, i) => (
                        <div
                          key={i}
                          className={`rounded-none ${
                            (i * 3 + indexAndHash(transaction.receiptNumber)) % 2 === 0
                              ? 'bg-[#111113]'
                              : 'bg-transparent'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                  <span className="text-[6px] text-slate-500 font-mono">NMID: ID1020304050</span>
                </div>
              ) : (
                <div className="pt-1 text-[9px] font-bold text-center uppercase tracking-wide">
                  [ TRANS_SUCCESSFUL_ONLINE ]
                </div>
              )}
            </div>

            {/* Footer Message */}
            <div className="text-center pt-3 border-t border-dashed border-slate-300 space-y-0.5">
              <p className="text-[8px] font-bold text-slate-600 tracking-tight uppercase">
                {storeInfo.headerMessage}
              </p>
              <p className="text-[7px] text-slate-500 leading-tight">
                {storeInfo.footerMessage}
              </p>
              <div className="text-[7px] text-slate-400 font-mono mt-1.5 uppercase">
                *** THANK YOU ***
              </div>
            </div>

          </div>
        </div>

        {/* Simulated Thermal Printer Roll Tear and buttons */}
        <div className="p-4 border-t border-border-tech flex flex-col gap-2 bg-surface-tech">
          <div className="flex gap-2">
            <button
              onClick={handlePrint}
              disabled={isPrinting}
              className={`flex-1 font-mono font-bold text-xs py-2.5 transition-all flex items-center justify-center gap-2 ${
                isPrinting
                  ? 'bg-border-tech text-slate-500 cursor-wait border border-dashed border-slate-700'
                  : 'bg-accent-tech text-[#111113] hover:bg-emerald-400 font-extrabold'
              }`}
            >
              {isPrinting ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-[#111113] border-t-transparent rounded-full animate-spin" />
                  PRINTING...
                </>
              ) : isPrinted ? (
                <>
                  <Check className="w-4 h-4" />
                  SUCCESSFULLY_PRINTED
                </>
              ) : (
                <>
                  <Printer className="w-4 h-4" />
                  TRIGGER_THERMAL_PRINT
                </>
              )}
            </button>

            <button
              onClick={() => alert('Faktur dikirim ke Email Anda!')}
              className="p-2.5 border border-border-tech text-slate-300 hover:text-white bg-[#09090b] hover:bg-surface-tech transition-colors"
              title="Kirim Struk"
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={onClose}
            className="w-full font-mono text-xs font-bold uppercase py-2 bg-[#09090b] border border-border-tech text-slate-400 hover:text-white hover:bg-surface-tech transition-colors"
          >
            DISMISS_BUFFER
          </button>
        </div>

      </div>
    </div>
  );
}

// Simple hash helper to generate static deterministic values
function indexAndHash(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash += str.charCodeAt(i);
  }
  return hash;
}
