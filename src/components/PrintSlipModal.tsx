import React, { useState } from 'react'
import { X, Printer } from 'lucide-react'
import type { SavedSlip } from '../types'
import { formatCurrencyAmount } from '../utils/numberToWords'

interface PrintSlipModalProps {
  slip: Omit<SavedSlip, 'id' | 'date'> | null
  onClose: () => void
}

export const PrintSlipModal: React.FC<PrintSlipModalProps> = ({ slip, onClose }) => {
  const [storeName, setStoreName] = useState<string>('Main Store Cash Counter')
  const [cashierName, setCashierName] = useState<string>('Cashier #1')

  if (!slip) return null

  const handlePrint = () => {
    window.print()
  }

  const currentDate = new Date().toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative my-8 print:m-0 print:p-2 print:shadow-none print:w-full">
        {/* Close Button - hidden in print */}
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition print:hidden"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Voucher Header */}
        <div className="text-center border-b-2 border-slate-900 pb-4 mb-4">
          <input
            type="text"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            className="text-xl sm:text-2xl font-black text-center w-full focus:outline-none focus:bg-slate-50 uppercase tracking-tight"
          />
          <h3 className="text-xs font-bold uppercase tracking-widest text-slate-600 mt-1">
            Cash Denomination Voucher / Deposit Slip
          </h3>
          <div className="flex items-center justify-between text-[11px] text-slate-600 mt-2 font-mono">
            <span>Date: {currentDate}</span>
            <span>Ref: QC-{Math.floor(100000 + Math.random() * 900000)}</span>
          </div>
        </div>

        {/* Denomination Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs font-mono border-collapse mb-4">
            <thead>
              <tr className="border-b-2 border-slate-900 text-left font-bold uppercase">
                <th className="py-1.5 px-2">Denom</th>
                <th className="py-1.5 px-2 text-center">Count</th>
                <th className="py-1.5 px-2 text-right">Amount ({slip.symbol})</th>
              </tr>
            </thead>
            <tbody>
              {slip.items.map((item, idx) => (
                <tr key={idx} className="border-b border-slate-200">
                  <td className="py-1.5 px-2 font-semibold">{item.label}</td>
                  <td className="py-1.5 px-2 text-center">{item.count}</td>
                  <td className="py-1.5 px-2 text-right font-medium">
                    {formatCurrencyAmount(item.subtotal, slip.symbol)}
                  </td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-slate-900 font-bold text-sm">
                <td className="py-2 px-2">Total Notes: {slip.totalNotes}</td>
                <td className="py-2 px-2 text-center">GRAND TOTAL</td>
                <td className="py-2 px-2 text-right text-base font-black">
                  {formatCurrencyAmount(slip.totalAmount, slip.symbol)}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>

        {/* In Words */}
        <div className="border border-slate-300 rounded-xl p-3 bg-slate-50 mb-6 text-xs font-mono">
          <span className="font-bold text-[10px] text-slate-500 uppercase tracking-wider block mb-0.5">
            Amount In Words:
          </span>
          <p className="font-semibold text-slate-800 italic">
            "{slip.amountInWords}"
          </p>
        </div>

        {/* Signatures */}
        <div className="grid grid-cols-2 gap-8 pt-6 border-t border-slate-300 text-xs font-mono text-center">
          <div>
            <div className="h-10 border-b border-dashed border-slate-400 mb-1"></div>
            <input
              type="text"
              value={cashierName}
              onChange={(e) => setCashierName(e.target.value)}
              className="text-center w-full font-bold text-slate-700 focus:outline-none"
            />
            <span className="text-[10px] text-slate-500 uppercase">Cashier / Prepared By</span>
          </div>
          <div>
            <div className="h-10 border-b border-dashed border-slate-400 mb-1"></div>
            <span className="font-bold text-slate-700 block mt-1">Verified / Depositor</span>
            <span className="text-[10px] text-slate-500 uppercase">Authorized Signature</span>
          </div>
        </div>

        {/* Print Controls - hidden during actual print */}
        <div className="flex items-center justify-end gap-3 mt-8 pt-4 border-t border-slate-200 print:hidden">
          <button
            onClick={onClose}
            className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
          >
            Cancel
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 bg-slate-950 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition flex items-center gap-2 shadow-lg"
          >
            <Printer className="w-4 h-4" />
            <span>Print Voucher (Ctrl + P)</span>
          </button>
        </div>
      </div>
    </div>
  )
}
