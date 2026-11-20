import React, { useState, useMemo } from 'react'
import {
  Copy,
  Share2,
  Printer,
  BookmarkPlus,
  RotateCcw,
  Check,
  Plus,
  Minus,
} from 'lucide-react'
import confetti from 'canvas-confetti'
import type { CurrencyConfig, SavedSlip } from '../types'
import { formatReceiptText } from '../utils/calculator'
import { numberToWordsIndian, numberToWordsWestern, formatCurrencyAmount } from '../utils/numberToWords'
import { playTickSound, playSuccessSound, playClearSound } from '../utils/sound'

interface CashTallyCounterProps {
  currency: CurrencyConfig
  onSaveSlip: (slip: Omit<SavedSlip, 'id' | 'date'>) => void
  onOpenPrint: (slip: Omit<SavedSlip, 'id' | 'date'>) => void
}

export const CashTallyCounter: React.FC<CashTallyCounterProps> = ({
  currency,
  onSaveSlip,
  onOpenPrint,
}) => {
  // Store note counts keyed by denomination value
  const [counts, setCounts] = useState<Record<number, number>>({})
  const [slipNote, setSlipNote] = useState<string>('')
  const [copied, setCopied] = useState<boolean>(false)
  const [savedToast, setSavedToast] = useState<boolean>(false)

  // Handle direct input change
  const handleInputChange = (val: number, str: string) => {
    playTickSound()
    const parsed = parseInt(str, 10)
    setCounts((prev) => {
      const next = { ...prev }
      if (isNaN(parsed) || parsed <= 0) {
        delete next[val]
      } else {
        next[val] = parsed
      }
      return next
    })
  }

  // Stepper increment / decrement
  const handleStep = (val: number, delta: number) => {
    playTickSound()
    setCounts((prev) => {
      const next = { ...prev }
      const current = next[val] || 0
      const updated = Math.max(0, current + delta)
      if (updated === 0) {
        delete next[val]
      } else {
        next[val] = updated
      }
      return next
    })
  }

  // Clear all counts
  const handleClear = () => {
    playClearSound()
    setCounts({})
    setSlipNote('')
  }

  // Calculate totals
  const { totalAmount, totalNotes, items } = useMemo(() => {
    let sumAmount = 0
    let sumNotes = 0
    const list: { value: number; label: string; count: number; subtotal: number; color?: string; isCoin?: boolean }[] = []

    // Sort descending
    const sorted = [...currency.denominations].sort((a, b) => b.value - a.value)

    for (const d of sorted) {
      const count = counts[d.value] || 0
      if (count > 0) {
        const subtotal = count * d.value
        sumAmount += subtotal
        sumNotes += count
        list.push({
          value: d.value,
          label: d.label,
          count,
          subtotal,
          color: d.color,
          isCoin: d.isCoin,
        })
      }
    }

    return {
      totalAmount: Math.round(sumAmount * 100) / 100,
      totalNotes: sumNotes,
      items: list,
    }
  }, [counts, currency.denominations])

  // Convert to words
  const amountInWords = useMemo(() => {
    if (totalAmount <= 0) return 'Zero'
    return currency.numberSystem === 'indian'
      ? numberToWordsIndian(totalAmount)
      : numberToWordsWestern(totalAmount, currency.name)
  }, [totalAmount, currency])

  // Prepare slip payload
  const currentSlipPayload = useMemo((): Omit<SavedSlip, 'id' | 'date'> => {
    return {
      title: slipNote.trim() ? `Cash Tally - ${slipNote.trim()}` : 'Cash Register Tally',
      currencyCode: currency.code,
      symbol: currency.symbol,
      type: 'tally',
      totalAmount,
      totalNotes,
      items: items.map((it) => ({
        value: it.value,
        label: it.label,
        count: it.count,
        subtotal: it.subtotal,
      })),
      amountInWords,
    }
  }, [slipNote, currency, totalAmount, totalNotes, items, amountInWords])

  // Copy text
  const handleCopy = async () => {
    playSuccessSound()
    const text = formatReceiptText({
      title: currentSlipPayload.title,
      symbol: currency.symbol,
      currencyName: currency.name,
      totalAmount,
      totalNotes,
      items,
      amountInWords,
      notes: slipNote.trim() || undefined,
    })

    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Fallback
    }
  }

  // Share to WhatsApp
  const handleShareWhatsApp = () => {
    playSuccessSound()
    const text = formatReceiptText({
      title: currentSlipPayload.title,
      symbol: currency.symbol,
      currencyName: currency.name,
      totalAmount,
      totalNotes,
      items,
      amountInWords,
      notes: slipNote.trim() || undefined,
    })
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  // Save Record
  const handleSave = () => {
    if (totalAmount <= 0) return
    playSuccessSound()
    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
      })
    } catch {
      // Ignore
    }
    onSaveSlip(currentSlipPayload)
    setSavedToast(true)
    setTimeout(() => setSavedToast(false), 2500)
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Header Info / Optional Tag */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-5 shadow-2xl backdrop-blur-xl flex flex-wrap items-center justify-between gap-3">
        <div className="flex-1 min-w-[200px]">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 block mb-1">
            Memo / Register Name (Optional)
          </label>
          <input
            type="text"
            value={slipNote}
            onChange={(e) => setSlipNote(e.target.value)}
            placeholder="e.g. Counter 1, Evening Closing, Bank Deposit..."
            className="w-full bg-slate-950/70 border border-slate-700/80 rounded-xl px-3 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        {totalNotes > 0 && (
          <button
            onClick={handleClear}
            className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-400 hover:text-red-400 hover:bg-red-500/10 border border-slate-700/60 transition flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset All</span>
          </button>
        )}
      </div>

      {/* Denominations Tally Grid */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-4 sm:p-6 shadow-2xl backdrop-blur-xl space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-slate-800/80 text-xs font-bold text-slate-400 uppercase tracking-wider">
          <span className="w-24">Denomination</span>
          <span className="text-center flex-1">Count (Pieces)</span>
          <span className="w-28 text-right">Subtotal</span>
        </div>

        <div className="space-y-2">
          {currency.denominations.map((d) => {
            const count = counts[d.value] || 0
            const subtotal = count * d.value
            const isFilled = count > 0

            return (
              <div
                key={d.value}
                className={`flex items-center justify-between p-2.5 sm:p-3 rounded-2xl border transition-all ${
                  isFilled
                    ? 'bg-emerald-950/20 border-emerald-500/30 shadow-md'
                    : 'bg-slate-950/50 border-slate-800/70 hover:border-slate-700/70'
                }`}
              >
                {/* Denomination Badge */}
                <div className="w-24 flex items-center gap-1.5">
                  <span
                    className={`text-xs font-bold px-2.5 py-1.5 rounded-xl border bg-gradient-to-r ${
                      d.color || 'from-slate-800 to-slate-900 text-slate-200 border-slate-700'
                    }`}
                  >
                    {d.label}
                  </span>
                </div>

                {/* Counter Input with Stepper */}
                <div className="flex items-center justify-center gap-1.5 flex-1 max-w-[220px]">
                  <button
                    onClick={() => handleStep(d.value, -1)}
                    disabled={count === 0}
                    className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 disabled:opacity-30 disabled:pointer-events-none flex items-center justify-center border border-slate-700/70 transition"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>

                  <input
                    type="number"
                    min="0"
                    value={count === 0 ? '' : count}
                    onChange={(e) => handleInputChange(d.value, e.target.value)}
                    placeholder="0"
                    className="w-16 sm:w-20 text-center bg-slate-900 border border-slate-700 rounded-lg py-1 text-sm font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  />

                  <button
                    onClick={() => handleStep(d.value, 1)}
                    className="w-8 h-8 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 flex items-center justify-center border border-slate-700/70 transition"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>

                  {/* Quick +10 button for bulk counting */}
                  <button
                    onClick={() => handleStep(d.value, 10)}
                    className="hidden sm:flex text-[10px] font-bold px-1.5 py-1 rounded bg-slate-800/60 hover:bg-slate-750 text-slate-400 hover:text-white border border-slate-700/50 transition"
                    title="Add 10"
                  >
                    +10
                  </button>
                </div>

                {/* Subtotal */}
                <div className="w-28 text-right">
                  <span
                    className={`text-sm font-bold ${
                      isFilled ? 'text-emerald-400' : 'text-slate-600'
                    }`}
                  >
                    {formatCurrencyAmount(subtotal, currency.symbol)}
                  </span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Sticky Bottom Summary Bar */}
      <div className="sticky bottom-4 z-20 bg-slate-900/95 border border-slate-800/90 rounded-3xl p-4 sm:p-5 shadow-2xl backdrop-blur-xl space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400 block">
              Grand Total ({totalNotes} notes)
            </span>
            <span className="text-2xl sm:text-3xl font-black text-emerald-400 tracking-tight">
              {formatCurrencyAmount(totalAmount, currency.symbol)}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              disabled={totalAmount === 0}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700/70 disabled:opacity-40 disabled:pointer-events-none transition flex items-center gap-1.5"
              title="Copy Slip"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span className="hidden sm:inline">{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handleShareWhatsApp}
              disabled={totalAmount === 0}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold border border-emerald-500/40 disabled:opacity-40 disabled:pointer-events-none transition flex items-center gap-1.5"
              title="Share to WhatsApp"
            >
              <Share2 className="w-4 h-4" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>

            <button
              onClick={() => onOpenPrint(currentSlipPayload)}
              disabled={totalAmount === 0}
              className="p-2 sm:px-3 sm:py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700/70 disabled:opacity-40 disabled:pointer-events-none transition flex items-center gap-1.5"
              title="Print Deposit Slip"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Print</span>
            </button>

            <button
              onClick={handleSave}
              disabled={totalAmount === 0}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold hover:brightness-110 disabled:opacity-40 disabled:pointer-events-none transition flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
            >
              <BookmarkPlus className="w-4 h-4" />
              <span>{savedToast ? 'Saved!' : 'Save'}</span>
            </button>
          </div>
        </div>

        {totalAmount > 0 && (
          <div className="pt-2 border-t border-slate-800/80">
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-0.5">
              In Words
            </span>
            <p className="text-xs text-emerald-300 font-medium italic">
              "{amountInWords}"
            </p>
          </div>
        )}
      </div>
    </div>
  )
}
