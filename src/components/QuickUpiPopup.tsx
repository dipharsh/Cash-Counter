import React, { useState, useMemo, useRef, useEffect } from 'react'
import {
  Copy,
  Share2,
  RotateCcw,
  Check,
  Coins,
  Volume2,
  VolumeX,
  Smartphone,
  Layers,
  ArrowRight,
  Printer,
} from 'lucide-react'
import confetti from 'canvas-confetti'
import { SUPPORTED_CURRENCIES } from '../data/currencies'
import type { CurrencyCode, CurrencyConfig, SavedSlip } from '../types'
import { calculateBreakdown, formatReceiptText } from '../utils/calculator'
import { numberToWordsIndian, numberToWordsWestern, formatCurrencyAmount } from '../utils/numberToWords'
import { playTickSound, playSuccessSound, playClearSound } from '../utils/sound'

interface QuickUpiPopupProps {
  currentCurrencyCode: CurrencyCode
  onSelectCurrency: (code: CurrencyCode) => void
  soundEnabled: boolean
  onToggleSound: () => void
  onOpenAndroidModal: () => void
  onOpenFullRegister: () => void
  onOpenPrint: (slip: Omit<SavedSlip, 'id' | 'date'>) => void
}

export const QuickUpiPopup: React.FC<QuickUpiPopupProps> = ({
  currentCurrencyCode,
  onSelectCurrency,
  soundEnabled,
  onToggleSound,
  onOpenAndroidModal,
  onOpenFullRegister,
  onOpenPrint,
}) => {
  const [amountInput, setAmountInput] = useState<string>('3870')
  const [disabledDenoms, setDisabledDenoms] = useState<Set<number>>(new Set())
  const [copied, setCopied] = useState<boolean>(false)
  const inputRef = useRef<HTMLInputElement>(null)

  const currency: CurrencyConfig = useMemo(() => {
    return SUPPORTED_CURRENCIES.find((c) => c.code === currentCurrencyCode) || SUPPORTED_CURRENCIES[0]
  }, [currentCurrencyCode])

  // Auto focus input on mount
  useEffect(() => {
    inputRef.current?.focus()
  }, [])

  // Quick preset steps based on currency scale
  const quickSteps = useMemo(() => {
    if (currency.code === 'JPY') return [500, 1000, 5000, 10000]
    if (currency.code === 'AED' || currency.code === 'SAR') return [20, 50, 100, 500]
    if (currency.code === 'USD' || currency.code === 'EUR' || currency.code === 'GBP') return [10, 20, 50, 100]
    return [100, 200, 500, 2000] // INR default
  }, [currency.code])

  const numericAmount = useMemo(() => {
    const parsed = parseFloat(amountInput)
    return isNaN(parsed) || parsed < 0 ? 0 : parsed
  }, [amountInput])

  // Run greedy breakdown calculation
  const breakdown = useMemo(() => {
    return calculateBreakdown(numericAmount, currency.denominations, {}, disabledDenoms)
  }, [numericAmount, currency.denominations, disabledDenoms])

  // Convert to words
  const amountInWords = useMemo(() => {
    if (numericAmount <= 0) return 'Zero'
    return currency.numberSystem === 'indian'
      ? numberToWordsIndian(numericAmount)
      : numberToWordsWestern(numericAmount, currency.name)
  }, [numericAmount, currency])

  // Quick step add
  const addQuickStep = (step: number) => {
    playTickSound()
    const current = parseFloat(amountInput) || 0
    setAmountInput(String(current + step))
  }

  // Handle clear
  const handleClear = () => {
    playClearSound()
    setAmountInput('')
    inputRef.current?.focus()
  }

  // Toggle specific denomination on/off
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

  // Prepare slip payload for sharing / printing
  const currentSlipPayload = useMemo((): Omit<SavedSlip, 'id' | 'date'> => {
    return {
      title: 'Cash Denomination Breakdown',
      currencyCode: currency.code,
      symbol: currency.symbol,
      type: 'breakdown',
      totalAmount: numericAmount,
      totalNotes: breakdown.totalNotes,
      items: breakdown.items.map((it) => ({
        value: it.denomination.value,
        label: it.denomination.label,
        count: it.count,
        subtotal: it.subtotal,
      })),
      amountInWords,
    }
  }, [currency, numericAmount, breakdown, amountInWords])

  // Copy breakdown
  const handleCopy = async () => {
    if (numericAmount <= 0) return
    playSuccessSound()
    try {
      confetti({ particleCount: 30, spread: 50, origin: { y: 0.8 } })
    } catch {
      //
    }
    const text = formatReceiptText({
      title: 'QuickCash Breakdown',
      symbol: currency.symbol,
      currencyName: currency.name,
      totalAmount: numericAmount,
      totalNotes: breakdown.totalNotes,
      items: currentSlipPayload.items,
      amountInWords,
    })
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      //
    }
  }

  // Share to WhatsApp
  const handleShareWhatsApp = () => {
    if (numericAmount <= 0) return
    playSuccessSound()
    const text = formatReceiptText({
      title: 'QuickCash Breakdown',
      symbol: currency.symbol,
      currencyName: currency.name,
      totalAmount: numericAmount,
      totalNotes: breakdown.totalNotes,
      items: currentSlipPayload.items,
      amountInWords,
    })
    const url = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-3 sm:p-6 bg-slate-950/90 relative overflow-hidden">
      {/* Ambient background glow */}
      <div className="absolute -top-32 -left-32 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -right-32 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

      {/* Main Quick-UPI Style Popup Dialog */}
      <div className="w-full max-w-md bg-slate-900/95 border border-slate-800/90 rounded-[28px] p-5 sm:p-6 shadow-2xl backdrop-blur-2xl relative z-10 flex flex-col space-y-4">
        
        {/* Top Header: Logo + Currency Picker + Quick Controls */}
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-800/70">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 flex items-center justify-center shadow-md shadow-emerald-500/20">
              <div className="w-full h-full bg-slate-950 rounded-[9px] flex items-center justify-center">
                <Coins className="w-4 h-4 text-emerald-400" />
              </div>
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight leading-none flex items-center gap-1.5">
                Quick<span className="text-emerald-400">Cash</span>
              </h2>
              <span className="text-[10px] text-slate-400 font-medium">
                Denomination Dispenser
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {/* Currency Dropdown Pill */}
            <div className="relative">
              <select
                value={currentCurrencyCode}
                onChange={(e) => onSelectCurrency(e.target.value as CurrencyCode)}
                aria-label="Select Currency"
                className="appearance-none bg-slate-800/90 hover:bg-slate-750 text-slate-200 text-xs font-semibold pl-2.5 pr-6 py-1.5 rounded-xl border border-slate-700/80 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer transition shadow-inner"
              >
                {SUPPORTED_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-slate-900 text-white">
                    {c.flag} {c.code} ({c.symbol})
                  </option>
                ))}
              </select>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-[9px]">
                ▼
              </div>
            </div>

            {/* Sound Toggle */}
            <button
              onClick={onToggleSound}
              title={soundEnabled ? 'Mute' : 'Sound On'}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition"
            >
              {soundEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        {/* Enter Amount Input (Clean, Big, Focused) */}
        <div>
          <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-400 mb-1.5">
            Enter Cash Amount
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-4 text-2xl sm:text-3xl font-black text-emerald-400 pointer-events-none">
              {currency.symbol}
            </span>
            <input
              ref={inputRef}
              type="number"
              inputMode="decimal"
              step="any"
              min="0"
              value={amountInput}
              onChange={(e) => {
                playTickSound()
                setAmountInput(e.target.value)
              }}
              placeholder="0"
              className="w-full bg-slate-950/90 border border-slate-700/80 rounded-2xl pl-12 pr-10 py-3 text-2xl sm:text-3xl font-black text-white tracking-tight focus:outline-none focus:ring-2 focus:ring-emerald-500/50 shadow-inner"
            />
            {amountInput && (
              <button
                onClick={handleClear}
                className="absolute right-3 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition"
                title="Clear"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Quick preset step chips */}
          <div className="flex flex-wrap items-center gap-1.5 mt-2.5">
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Quick:</span>
            {quickSteps.map((step) => (
              <button
                key={step}
                onClick={() => addQuickStep(step)}
                className="text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 hover:text-white border border-slate-700/60 transition shadow-sm"
              >
                +{currency.symbol}{step.toLocaleString()}
              </button>
            ))}
          </div>
        </div>

        {/* Real-time Physical Cash Breakdown Card */}
        {numericAmount > 0 ? (
          <div className="space-y-3 pt-1">
            {/* Summary Bar */}
            <div className="flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-950/30 border border-emerald-500/30">
              <span className="text-xs font-semibold text-emerald-300">
                Physical Cash Required:
              </span>
              <span className="text-xs font-black text-emerald-400 px-2 py-0.5 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                {breakdown.totalNotes} {breakdown.totalNotes === 1 ? 'bill/coin' : 'bills/coins'}
              </span>
            </div>

            {/* List of Physical Banknotes & Coins Required */}
            <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-1">
              {breakdown.items.map((item) => (
                <div
                  key={item.denomination.value}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-slate-950/70 border border-slate-800/90 hover:border-slate-700 transition"
                >
                  <div className="flex items-center gap-2.5">
                    {/* Banknote Badge */}
                    <button
                      onClick={() => toggleDenomination(item.denomination.value)}
                      title="Tap to exclude if not available"
                      className={`text-xs font-bold px-2.5 py-1 rounded-lg border bg-gradient-to-r shadow-sm transition ${
                        item.denomination.color || 'from-slate-800 to-slate-900 text-slate-200 border-slate-700'
                      }`}
                    >
                      {item.denomination.label}
                    </button>
                    <span className="text-xs font-bold text-slate-300">
                      × {item.count} <span className="text-[10px] text-slate-500 font-normal">{item.denomination.isCoin ? 'coin' : 'note'}{item.count > 1 ? 's' : ''}</span>
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <ArrowRight className="w-3 h-3 text-slate-600" />
                    <span className="text-xs font-extrabold text-white">
                      {formatCurrencyAmount(item.subtotal, currency.symbol)}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* In Words */}
            <div className="p-2.5 rounded-xl bg-slate-950/50 border border-slate-800 text-[11px] text-emerald-300 font-medium italic">
              "{amountInWords}"
            </div>
          </div>
        ) : (
          <div className="py-8 text-center text-slate-500 text-xs">
            <Coins className="w-8 h-8 text-slate-700 mx-auto mb-2 opacity-50" />
            <p>Enter an amount above to see the physical cash breakdown</p>
          </div>
        )}

        {/* Action Buttons (Copy, WhatsApp, Print) */}
        {numericAmount > 0 && (
          <div className="grid grid-cols-3 gap-2 pt-1 border-t border-slate-800/80">
            <button
              onClick={handleCopy}
              className="py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700 transition flex items-center justify-center gap-1.5 shadow"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              onClick={handleShareWhatsApp}
              className="py-2.5 px-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold border border-emerald-500/40 transition flex items-center justify-center gap-1.5 shadow"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </button>

            <button
              onClick={() => onOpenPrint(currentSlipPayload)}
              className="py-2.5 px-2 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-200 text-xs font-semibold border border-slate-700 transition flex items-center justify-center gap-1.5 shadow"
            >
              <Printer className="w-3.5 h-3.5 text-slate-400" />
              <span>Print</span>
            </button>
          </div>
        )}

        {/* Bottom Utility Bar: Android APK + Register Switcher */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-xs">
          <button
            onClick={onOpenAndroidModal}
            className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 transition"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Install APK</span>
          </button>

          <button
            onClick={onOpenFullRegister}
            className="text-[11px] font-semibold text-slate-400 hover:text-slate-200 flex items-center gap-1.5 transition"
          >
            <Layers className="w-3.5 h-3.5 text-slate-400" />
            <span>Full Register & Tally</span>
          </button>
        </div>
      </div>
    </div>
  )
}

