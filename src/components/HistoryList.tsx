import React from 'react'
import type { SavedSlip } from '../types'
import { Trash2, Copy, Share2, Printer, Calendar, Banknote, Clock } from 'lucide-react'
import { formatCurrencyAmount } from '../utils/numberToWords'
import { formatReceiptText } from '../utils/calculator'
import { playTickSound, playClearSound, playSuccessSound } from '../utils/sound'

interface HistoryListProps {
  slips: SavedSlip[]
  onDeleteSlip: (id: string) => void
  onClearAll: () => void
  onOpenPrint: (slip: Omit<SavedSlip, 'id' | 'date'>) => void
}

export const HistoryList: React.FC<HistoryListProps> = ({
  slips,
  onDeleteSlip,
  onClearAll,
  onOpenPrint,
}) => {
  if (slips.length === 0) {
    return (
      <div className="w-full max-w-xl mx-auto px-4 py-16 text-center">
        <div className="w-16 h-16 rounded-3xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-600">
          <Banknote className="w-8 h-8" />
        </div>
        <h3 className="text-base font-bold text-slate-300">No Saved Records Yet</h3>
        <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
          When you split cash or complete a tally, tap "Save Record" to store it here for day-end reconciliation.
        </p>
      </div>
    )
  }

  const handleCopySlip = async (slip: SavedSlip) => {
    playSuccessSound()
    const text = formatReceiptText({
      title: slip.title,
      symbol: slip.symbol,
      currencyName: slip.currencyCode,
      totalAmount: slip.totalAmount,
      totalNotes: slip.totalNotes,
      items: slip.items,
      amountInWords: slip.amountInWords,
    })
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      //
    }
  }

  const handleShareSlip = (slip: SavedSlip) => {
    playSuccessSound()
    const text = formatReceiptText({
      title: slip.title,
      symbol: slip.symbol,
      currencyName: slip.currencyCode,
      totalAmount: slip.totalAmount,
      totalNotes: slip.totalNotes,
      items: slip.items,
      amountInWords: slip.amountInWords,
    })
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-300">
            Saved Slips & Records
          </h2>
          <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-semibold border border-slate-700">
            {slips.length}
          </span>
        </div>

        <button
          onClick={() => {
            playClearSound()
            if (window.confirm('Are you sure you want to clear all history records?')) {
              onClearAll()
            }
          }}
          className="text-xs text-red-400 hover:text-red-300 transition flex items-center gap-1 font-medium"
        >
          <Trash2 className="w-3.5 h-3.5" />
          <span>Clear All</span>
        </button>
      </div>

      <div className="space-y-3">
        {slips.map((slip) => (
          <div
            key={slip.id}
            className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-lg backdrop-blur-md space-y-3 hover:border-slate-700 transition"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${
                      slip.type === 'breakdown'
                        ? 'bg-blue-500/20 text-blue-300 border border-blue-500/30'
                        : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    }`}
                  >
                    {slip.type}
                  </span>
                  <h4 className="text-sm font-bold text-white tracking-tight">
                    {slip.title}
                  </h4>
                </div>

                <div className="flex items-center gap-2 mt-1.5 text-slate-400 text-xs">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{new Date(slip.date).toLocaleDateString()}</span>
                  <Clock className="w-3.5 h-3.5 ml-1" />
                  <span>{new Date(slip.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
              </div>

              <div className="text-right">
                <span className="text-lg font-black text-emerald-400">
                  {formatCurrencyAmount(slip.totalAmount, slip.symbol)}
                </span>
                <span className="block text-[11px] text-slate-400">
                  {slip.totalNotes} total units
                </span>
              </div>
            </div>

            {/* Note tags preview */}
            <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-800/80">
              {slip.items.map((item) => (
                <span
                  key={item.label}
                  className="text-[11px] px-2 py-0.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300"
                >
                  {item.label} × {item.count}
                </span>
              ))}
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800/60">
              <button
                onClick={() => handleCopySlip(slip)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Copy Slip Text"
              >
                <Copy className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleShareSlip(slip)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-emerald-400 hover:bg-slate-800 transition"
                title="Share via WhatsApp"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => onOpenPrint(slip)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Print Deposit Slip"
              >
                <Printer className="w-4 h-4" />
              </button>
              <button
                onClick={() => {
                  playTickSound()
                  onDeleteSlip(slip.id)
                }}
                className="p-1.5 rounded-lg text-slate-500 hover:text-red-400 hover:bg-red-500/10 transition"
                title="Delete"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
