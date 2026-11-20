import React from 'react'
import { Coins, Volume2, VolumeX, Sparkles, Printer, Smartphone } from 'lucide-react'
import { SUPPORTED_CURRENCIES } from '../data/currencies'
import type { CurrencyCode } from '../types'

interface HeaderProps {
  currentCurrency: CurrencyCode
  onSelectCurrency: (code: CurrencyCode) => void
  soundEnabled: boolean
  onToggleSound: () => void
  onOpenQuickInfo: () => void
  onOpenPrintDirect: () => void
  onOpenAndroidModal: () => void
}

export const Header: React.FC<HeaderProps> = ({
  currentCurrency,
  onSelectCurrency,
  soundEnabled,
  onToggleSound,
  onOpenQuickInfo,
  onOpenPrintDirect,
  onOpenAndroidModal,
}) => {

  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 px-4 py-3 sm:px-6">
      <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 p-0.5 shadow-lg shadow-emerald-500/20 flex items-center justify-center">
            <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
              <Coins className="w-5 h-5 text-emerald-400 animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
                Quick<span className="text-emerald-400">Cash</span>
              </h1>
              <span className="text-[10px] uppercase font-semibold tracking-wider px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                v1.0
              </span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">
              Denomination Splitter & Cash Tally Engine
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Currency Dropdown */}
          <div className="relative">
            <select
              value={currentCurrency}
              aria-label="Select Currency"
              onChange={(e) => onSelectCurrency(e.target.value as CurrencyCode)}
              className="appearance-none bg-slate-800/90 hover:bg-slate-800 text-slate-200 text-sm font-medium pl-3 pr-8 py-2 rounded-xl border border-slate-700/80 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 cursor-pointer transition shadow-inner"
            >
              {SUPPORTED_CURRENCIES.map((c) => (
                <option key={c.code} value={c.code} className="bg-slate-900 text-white">
                  {c.flag} {c.code} ({c.symbol})
                </option>
              ))}
            </select>
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400 text-xs">
              ▼
            </div>
          </div>

          {/* Quick-UPI Inspired Info Modal */}
          <button
            onClick={onOpenQuickInfo}
            title="Quick Shortcuts & About"
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-emerald-300 border border-slate-700/70 transition flex items-center gap-1.5 text-xs font-medium"
          >
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span className="hidden md:inline">Quick Info</span>
          </button>

          {/* Android Device Run Modal */}
          <button
            onClick={onOpenAndroidModal}
            title="Run on Android Device"
            className="px-2.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition flex items-center gap-1.5 text-xs font-semibold"
          >
            <Smartphone className="w-4 h-4 text-emerald-400" />
            <span className="hidden sm:inline">Run on Android</span>
          </button>

          {/* Print Slip Shortcut */}
          <button
            onClick={onOpenPrintDirect}
            title="Print Deposit Slip"
            className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-300 hover:text-white border border-slate-700/70 transition"
          >
            <Printer className="w-4 h-4" />
          </button>

          {/* Sound Toggle */}
          <button
            onClick={onToggleSound}
            title={soundEnabled ? 'Mute Sounds' : 'Enable Click Sounds'}
            className={`p-2 rounded-xl border transition ${
              soundEnabled
                ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20'
                : 'bg-slate-800/80 text-slate-400 border-slate-700/70 hover:bg-slate-700/80'
            }`}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </header>
  )
}
