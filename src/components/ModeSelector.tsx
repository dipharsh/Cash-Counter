import React from 'react'
import { Split, Calculator, History } from 'lucide-react'

export type AppMode = 'breakdown' | 'tally' | 'history'

interface ModeSelectorProps {
  mode: AppMode
  onSelectMode: (mode: AppMode) => void
  historyCount: number
}

export const ModeSelector: React.FC<ModeSelectorProps> = ({ mode, onSelectMode, historyCount }) => {
  const tabs = [
    {
      id: 'breakdown' as AppMode,
      label: 'Split Amount',
      sublabel: 'Amount → Notes',
      icon: Split,
    },
    {
      id: 'tally' as AppMode,
      label: 'Cash Counter',
      sublabel: 'Notes → Total',
      icon: Calculator,
    },
    {
      id: 'history' as AppMode,
      label: 'Saved Slips',
      sublabel: `${historyCount} saved`,
      icon: History,
      badge: historyCount > 0 ? historyCount : null,
    },
  ]

  return (
    <div className="w-full max-w-xl mx-auto px-4 mt-6">
      <div className="grid grid-cols-3 p-1.5 bg-slate-900/90 rounded-2xl border border-slate-800 shadow-xl backdrop-blur-md">
        {tabs.map((tab) => {
          const Icon = tab.icon
          const isActive = mode === tab.id
          return (
            <button
              key={tab.id}
              onClick={() => onSelectMode(tab.id)}
              className={`relative flex flex-col items-center justify-center py-2.5 px-2 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-gradient-to-b from-slate-800 to-slate-850 text-white shadow-lg shadow-black/40 border border-slate-700/80'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <Icon
                  className={`w-4 h-4 transition-colors ${
                    isActive ? 'text-emerald-400' : 'text-slate-400'
                  }`}
                />
                <span className="text-xs sm:text-sm font-semibold tracking-wide">
                  {tab.label}
                </span>
                {tab.badge !== null && (
                  <span className="text-[10px] font-bold px-1.5 py-0.2 bg-emerald-500/20 text-emerald-400 rounded-full border border-emerald-500/30">
                    {tab.badge}
                  </span>
                )}
              </div>
              <span
                className={`text-[10px] mt-0.5 tracking-tight transition-colors ${
                  isActive ? 'text-emerald-300/80 font-medium' : 'text-slate-500'
                }`}
              >
                {tab.sublabel}
              </span>
            </button>
          )
        })}
      </div>
    </div>
  )
}

