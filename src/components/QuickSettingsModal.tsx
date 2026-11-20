import React from 'react'
import { X, Sparkles, Smartphone, Zap, CheckCircle2, QrCode, Layers, ShieldCheck } from 'lucide-react'

interface QuickSettingsModalProps {
  isOpen: boolean
  onClose: () => void
}

export const QuickSettingsModal: React.FC<QuickSettingsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-800 text-slate-100 rounded-3xl max-w-lg w-full p-6 sm:p-7 shadow-2xl relative my-8">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 rounded-full text-slate-400 hover:text-white hover:bg-slate-800 transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title */}
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              QuickCash Philosophy
            </h3>
            <p className="text-xs text-slate-400">
              Inspired by Mohd Zaid's <span className="text-emerald-400 font-medium">Quick-UPI</span>
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-4 text-xs text-slate-300">
          <div className="p-4 rounded-2xl bg-slate-950/70 border border-slate-800/80 space-y-2">
            <h4 className="font-bold text-white flex items-center gap-1.5 text-xs">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              What is this called in real life?
            </h4>
            <p className="text-slate-400 leading-relaxed">
              When you have an amount and need to know which physical notes to hand over, it is called a{' '}
              <strong className="text-slate-200">Cash Denomination Breakdown</strong> (or <strong className="text-slate-200">Cash Tally / Jama Chitthi</strong> in retail banking).
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-white">
                <Smartphone className="w-4 h-4 text-emerald-400" />
                <span>100% Offline & Private</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Just like Quick-UPI operates with zero server reliance, QuickCash runs fully locally in your browser.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-white">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span>Multi-Currency Ready</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Supports INR (₹), USD ($), EUR (€), GBP (£), AED, CAD, AUD, SAR, JPY with proper numbering systems.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-white">
                <QrCode className="w-4 h-4 text-emerald-400" />
                <span>Instant Sharing</span>
              </div>
              <p className="text-[11px] text-slate-400">
                One-tap formatted WhatsApp slip, clipboard copy, and printable bank vouchers.
              </p>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-950/60 border border-slate-800/80 space-y-1.5">
              <div className="flex items-center gap-1.5 font-bold text-white">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Zero Bloatware</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Fast keyboard navigation, sound toggles, and instant change calculation.
              </p>
            </div>
          </div>

          <div className="p-3 rounded-2xl bg-emerald-950/20 border border-emerald-500/20 text-[11px] text-emerald-300 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Tip: You can add QuickCash to your phone's home screen or desktop via Chrome menu <strong>(Install App / Add to Home Screen)</strong> to launch it just like a native Android app!
            </span>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold hover:bg-emerald-400 transition"
          >
            Got it, Let's Tally!
          </button>
        </div>
      </div>
    </div>
  )
}

