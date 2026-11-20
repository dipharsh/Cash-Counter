import React, { useState, useMemo } from 'react'
import {
  Copy,
  Share2,
  Printer,
  BookmarkPlus,
  RotateCcw,
  Check,
  ArrowRight,
  SlidersHorizontal,
  Banknote,
  Coins,
} from 'lucide-react'
import confetti from 'canvas-confetti'
import type { CurrencyConfig, SavedSlip } from '../types'
import { calculateBreakdown, formatReceiptText } from '../utils/calculator'
import { numberToWordsIndian, numberToWordsWestern, formatCurrencyAmount } from '../utils/numberToWords'
import { playTickSound, playSuccessSound, playClearSound } from '../utils/sound'

interface AmountBreakdownProps {
  currency: CurrencyConfig
  onSaveSlip: (slip: Omit<SavedSlip, 'id' | 'date'>) => void
  onOpenPrint: (slip: Omit<SavedSlip, 'id' | 'date'>) => void
}

export const AmountBreakdown: React.FC<AmountBreakdownProps> = ({
  currency,
  onSaveSlip,
  onOpenPrint,
}) => {
  const [rawAmount, setRawAmount] = useState<string>('3870')
  const [isChangeMode, setIsChangeMode] = useState<boolean>(false)
  const [billAmount, setBillAmount] = useState<string>('')
  const [cashTendered, setCashTendered] = useState<string>('')
  const [disabledDenoms, setDisabledDenoms] = useState<Set<number>>(new Set())
  const [showDenomFilter, setShowDenomFilter] = useState<boolean>(false)
  const [copied, setCopied] = useState<boolean>(false)
  const [savedToast, setSavedToast] = useState<boolean>(false)

  // Quick preset steps based on currency scale
  const quickSteps = useMemo(() => {
    if (currency.code === 'JPY') return [500, 1000, 5000, 10000]
    if (currency.code === 'AED' || currency.code === 'SAR') return [20, 50, 100, 500]
    if (currency.code === 'USD' || currency.code === 'EUR' || currency.code === 'GBP') return [10, 20, 50, 100]
    return [100, 200, 500, 2000] // INR default
  }, [currency.code])

  // Determine effective amount to break down
  const effectiveAmount = useMemo(() => {
    if (isChangeMode) {
      const bill = parseFloat(billAmount) || 0
      const tendered = parseFloat(cashTendered) || 0
      return Math.max(0, tendered - bill)
    }
    return parseFloat(rawAmount) || 0
  }, [isChangeMode, billAmount, cashTendered, rawAmount])

  // Run greedy breakdown calculation
  const breakdown = useMemo(() => {
    return calculateBreakdown(effectiveAmount, currency.denominations, {}, disabledDenoms)
  }, [effectiveAmount, currency.denominations, disabledDenoms])

  // Convert to words
  const amountInWords = useMemo(() => {
    if (effectiveAmount <= 0) return 'Zero'
    return currency.numberSystem === 'indian'
      ? numberToWordsIndian(effectiveAmount)
      : numberToWordsWestern(effectiveAmount, currency.name)
  }, [effectiveAmount, currency])

  // Handle toggling note availability
  const toggleDenomination = (val: number) => {
    playTickSound()
    setDisabledDenoms((prev) => {
      const next = new Set(prev)
      if (next.has(val)) {
        next.delete(val)
      } else {
        next.add(val)
      }
      return next
    })
  }

  // Quick step add
  const addQuickStep = (step: number) => {
    playTickSound()
    const current = parseFloat(rawAmount) || 0
    setRawAmount(String(current + step))
  }

  const handleClear = () => {
    playClearSound()
    setRawAmount('')
    setBillAmount('')
    setCashTendered('')
  }

  // Generate slip payload
  const currentSlipPayload = useMemo((): Omit<SavedSlip, 'id' | 'date'> => {
    return {
      title: isChangeMode ? 'Return Change Breakdown' : 'Cash Denomination Breakdown',
      currencyCode: currency.code,
      symbol: currency.symbol,
      type: 'breakdown',
      totalAmount: effectiveAmount,
      totalNotes: breakdown.totalNotes,
      items: breakdown.items.map((it) => ({
        value: it.denomination.value,
        label: it.denomination.label,
        count: it.count,
        subtotal: it.subtotal,
      })),
      amountInWords,
    }
  }, [isChangeMode, currency, effectiveAmount, breakdown, amountInWords])

  // Copy to clipboard
  const handleCopy = async () => {
    playSuccessSound()
    const text = formatReceiptText({
      title: currentSlipPayload.title,
      symbol: currency.symbol,
      currencyName: currency.name,
      totalAmount: effectiveAmount,
      totalNotes: breakdown.totalNotes,
      items: currentSlipPayload.items,
      amountInWords,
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
      totalAmount: effectiveAmount,
      totalNotes: breakdown.totalNotes,
      items: currentSlipPayload.items,
      amountInWords,
    })
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  // Save to history
  const handleSave = () => {
    if (effectiveAmount <= 0) return
    playSuccessSound()
    try {
      confetti({
        particleCount: 40,
        spread: 60,
        origin: { y: 0.8 },
      })
    } catch {
      // Ignore if confetti not supported
    }
    onSaveSlip(currentSlipPayload)
    setSavedToast(true)
    setTimeout(() => setSavedToast(false), 2500)
  }

  return (
    <div className="w-full max-w-2xl mx-auto px-4 py-6 space-y-6">
      {/* Top Card: Amount Input & Change Mode Toggle */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 sm:p-7 shadow-2xl backdrop-blur-xl space-y-5">
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {isChangeMode ? 'Change Return Calculator' : 'Enter Cash Amount'}
          </label>
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                playTickSound()
                setIsChangeMode(!isChangeMode)
              }}
              className={`text-xs font-medium px-3 py-1.5 rounded-full border transition flex items-center gap-1.5 ${
                isChangeMode
                  ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                  : 'bg-slate-800/80 text-slate-400 border-slate-700/60 hover:text-slate-300'
              }`}
            >
              <span>Change Return Mode</span>
            </button>
          </div>
        </div>

        {/* Input Fields */}
        {!isChangeMode ? (
          <div>
            <div className="relative flex items-center">
              <span className="absolute left-4 text-2xl sm:text-3xl font-extrabold text-emerald-400/80 pointer-events-none">
                {currency.symbol}
              </span>
              <input
                type="number"
                step="any"
                min="0"
                value={rawAmount}
                onChange={(e) => {
                  playTickSound()
                  setRawAmount(e.target.value)
                }}
                placeholder="0"
                className="w-full bg-slate-950/80 border border-slate-700/80 rounded-2xl pl-12 pr-12 py-3 sm:py-4 text-2xl sm:text-4xl font-black text-white tracking-tight focus:outline-none focus:ring-2 focus:ring-emerald-500/50 shadow-inner"
              />
              {rawAmount && (
                <button
                  onClick={handleClear}
                  className="absolute right-3.5 p-1.5 rounded-xl text-slate-500 hover:text-slate-300 hover:bg-slate-800/80 transition"
                  title="Clear"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Quick preset step buttons */}
            <div className="flex flex-wrap items-center gap-2 mt-3">
              <span className="text-[11px] font-medium text-slate-500 uppercase tracking-wider">Quick:</span>
              {quickSteps.map((step) => (
                <button
                  key={step}
                  onClick={() => addQuickStep(step)}
                  className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-800/90 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700/70 transition shadow-sm"
                >
                  +{currency.symbol}
                  {step.toLocaleString()}
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Total Bill / Due
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-slate-400">
                  {currency.symbol}
                </span>
                <input
                  type="number"
                  step="any"
                  value={billAmount}
                  onChange={(e) => {
                    playTickSound()
                    setBillAmount(e.target.value)
                  }}
                  placeholder="e.g. 730"
                  className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2.5 text-lg font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Cash Paid by Customer
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-emerald-400">
                  {currency.symbol}
                </span>
                <input
                  type="number"
                  step="any"
                  value={cashTendered}
                  onChange={(e) => {
                    playTickSound()
                    setCashTendered(e.target.value)
                  }}
                  placeholder="e.g. 1000"
                  className="w-full bg-slate-950/80 border border-slate-700/80 rounded-xl pl-9 pr-3 py-2.5 text-lg font-bold text-white focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                />
              </div>
            </div>

            <div className="sm:col-span-2 p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 flex items-center justify-between">
              <span className="text-xs font-semibold text-emerald-300">
                Change to Hand Over:
              </span>
              <span className="text-xl font-black text-emerald-400">
                {formatCurrencyAmount(effectiveAmount, currency.symbol)}
              </span>
            </div>
          </div>
        )}

        {/* Filter / Drawer Availability Toggle */}
        <div className="pt-2 border-t border-slate-800/80">
          <button
            onClick={() => setShowDenomFilter(!showDenomFilter)}
            className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition"
          >
            <SlidersHorizontal className="w-3.5 h-3.5 text-emerald-400" />
            <span>Customize Available Notes in Cash Drawer</span>
            {disabledDenoms.size > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30">
                {disabledDenoms.size} disabled
              </span>
            )}
          </button>

          {showDenomFilter && (
            <div className="mt-3 p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-2">
              <p className="text-[11px] text-slate-400">
                Tap a note to exclude it if you don't have it in your register. QuickCash will calculate using remaining notes:
              </p>
              <div className="flex flex-wrap gap-1.5">
                {currency.denominations.map((d) => {
                  const isDisabled = disabledDenoms.has(d.value)
                  return (
                    <button
                      key={d.value}
                      onClick={() => toggleDenomination(d.value)}
                      className={`text-xs px-2.5 py-1 rounded-lg border font-medium transition ${
                        isDisabled
                          ? 'bg-slate-900 text-slate-500 line-through border-slate-800 opacity-60'
                          : 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30 hover:bg-emerald-500/20'
                      }`}
                    >
                      {d.label}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Results Section */}
      {effectiveAmount > 0 && (
        <div className="space-y-4">
          {/* Summary Pills */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-3.5 flex flex-col">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Total Notes / Coins
              </span>
              <div className="flex items-center gap-2 mt-1">
                <Banknote className="w-4 h-4 text-emerald-400" />
                <span className="text-xl font-bold text-white">
                  {breakdown.totalNotes} <span className="text-xs text-slate-400 font-normal">bills</span>
                </span>
              </div>
            </div>

            <div className="bg-slate-900/80 border border-slate-800/90 rounded-2xl p-3.5 flex flex-col">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Total Cash
              </span>
              <span className="text-xl font-bold text-emerald-400 mt-1">
                {formatCurrencyAmount(effectiveAmount, currency.symbol)}
              </span>
            </div>

            <div className="col-span-2 sm:col-span-1 bg-slate-900/80 border border-slate-800/90 rounded-2xl p-3.5 flex flex-col justify-between">
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                Status
              </span>
              <span className="text-xs font-semibold text-emerald-400 flex items-center gap-1 mt-1">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                Exact match found
              </span>
            </div>
          </div>

          {/* Breakdown Items List */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-3xl p-5 shadow-2xl backdrop-blur-xl">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/80">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 flex items-center gap-2">
                <Coins className="w-4 h-4 text-emerald-400" />
                Physical Cash Breakdown
              </h3>
              <span className="text-xs text-slate-400 font-medium">
                {breakdown.items.length} denomination{breakdown.items.length > 1 ? 's' : ''}
              </span>
            </div>

            <div className="space-y-2.5">
              {breakdown.items.map((item) => (
                <div
                  key={item.denomination.value}
                  className="flex items-center justify-between p-3 rounded-2xl bg-slate-950/70 border border-slate-800/80 hover:border-slate-700/80 transition"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl border bg-gradient-to-r ${
                        item.denomination.color || 'from-slate-800 to-slate-900 text-slate-200 border-slate-700'
                      }`}
                    >
                      {item.denomination.label}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      × {item.count} {item.denomination.isCoin ? 'coin' : 'note'}{item.count > 1 ? 's' : ''}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <ArrowRight className="w-3.5 h-3.5 text-slate-600 hidden sm:block" />
                    <span className="text-sm sm:text-base font-bold text-white">
                      {formatCurrencyAmount(item.subtotal, currency.symbol)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* In Words Section */}
            <div className="mt-5 p-3.5 rounded-2xl bg-emerald-950/20 border border-emerald-500/20">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400/80 block mb-0.5">
                Amount in Words
              </span>
              <p className="text-xs sm:text-sm font-medium text-emerald-200/90 italic">
                "{amountInWords}"
              </p>
            </div>
          </div>

          {/* Action Floating / Sticky Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-900/95 border border-slate-800 rounded-2xl shadow-xl">
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700/70 transition flex items-center gap-1.5 shadow"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                <span>{copied ? 'Copied!' : 'Copy Slip'}</span>
              </button>

              <button
                onClick={handleShareWhatsApp}
                className="px-3.5 py-2 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-white text-xs font-semibold border border-emerald-500/40 transition flex items-center gap-1.5 shadow"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>

              <button
                onClick={() => onOpenPrint(currentSlipPayload)}
                className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700/70 transition flex items-center gap-1.5 shadow"
              >
                <Printer className="w-3.5 h-3.5 text-slate-400" />
                <span>Print Chit</span>
              </button>
            </div>

            <button
              onClick={handleSave}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-slate-950 text-xs font-bold hover:brightness-110 transition flex items-center gap-1.5 shadow-md shadow-emerald-500/20"
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              <span>{savedToast ? 'Saved to Records!' : 'Save Record'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
