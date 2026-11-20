import { useState, useEffect } from 'react'
import { QuickUpiPopup } from './components/QuickUpiPopup'
import { Header } from './components/Header'
import { ModeSelector, type AppMode } from './components/ModeSelector'
import { AmountBreakdown } from './components/AmountBreakdown'
import { CashTallyCounter } from './components/CashTallyCounter'
import { HistoryList } from './components/HistoryList'
import { PrintSlipModal } from './components/PrintSlipModal'
import { QuickSettingsModal } from './components/QuickSettingsModal'
import { AndroidInstallModal } from './components/AndroidInstallModal'
import { SUPPORTED_CURRENCIES } from './data/currencies'
import type { CurrencyCode, SavedSlip } from './types'
import { Zap } from 'lucide-react'

const STORAGE_KEY_CURRENCY = 'quickcash_currency'
const STORAGE_KEY_HISTORY = 'quickcash_history'
const STORAGE_KEY_SOUND = 'quickcash_sound'

export function App() {
  const [currentCurrencyCode, setCurrentCurrencyCode] = useState<CurrencyCode>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_CURRENCY)
    if (saved && SUPPORTED_CURRENCIES.some((c) => c.code === saved)) {
      return saved as CurrencyCode
    }
    return 'INR'
  })

  // 'quick' is the clean Quick-UPI style popup on app open
  const [viewMode, setViewMode] = useState<'quick' | 'detailed'>('quick')
  const [detailedMode, setDetailedMode] = useState<AppMode>('breakdown')

  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_SOUND)
    return saved !== null ? saved === 'true' : true
  })

  const [history, setHistory] = useState<SavedSlip[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_HISTORY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [printSlip, setPrintSlip] = useState<Omit<SavedSlip, 'id' | 'date'> | null>(null)
  const [isQuickInfoOpen, setIsQuickInfoOpen] = useState<boolean>(false)
  const [isAndroidModalOpen, setIsAndroidModalOpen] = useState<boolean>(false)

  // Persist currency
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_CURRENCY, currentCurrencyCode)
  }, [currentCurrencyCode])

  // Persist sound
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_SOUND, String(soundEnabled))
  }, [soundEnabled])

  // Persist history
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_HISTORY, JSON.stringify(history))
  }, [history])

  const currentCurrency =
    SUPPORTED_CURRENCIES.find((c) => c.code === currentCurrencyCode) || SUPPORTED_CURRENCIES[0]

  const handleSaveSlip = (slip: Omit<SavedSlip, 'id' | 'date'>) => {
    const newEntry: SavedSlip = {
      ...slip,
      id: 'slip_' + Date.now(),
      date: new Date().toISOString(),
    }
    setHistory((prev) => [newEntry, ...prev])
  }

  const handleDeleteSlip = (id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id))
  }

  const handleClearAllHistory = () => {
    setHistory([])
  }

  const handleOpenPrintDirect = () => {
    setPrintSlip({
      title: 'Cash Denomination Statement',
      currencyCode: currentCurrency.code,
      symbol: currentCurrency.symbol,
      type: 'tally',
      totalAmount: 0,
      totalNotes: 0,
      items: currentCurrency.denominations.map((d) => ({
        value: d.value,
        label: d.label,
        count: 0,
        subtotal: 0,
      })),
      amountInWords: 'Zero Only',
    })
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500 selection:text-white">
      {/* 
        Default Quick-UPI Mode:
        Opens instantly with the clean, centered popup dialog where you only enter the amount 
        and immediately see the physical cash notes required!
      */}
      {viewMode === 'quick' ? (
        <QuickUpiPopup
          currentCurrencyCode={currentCurrencyCode}
          onSelectCurrency={setCurrentCurrencyCode}
          soundEnabled={soundEnabled}
          onToggleSound={() => setSoundEnabled((prev) => !prev)}
          onOpenAndroidModal={() => setIsAndroidModalOpen(true)}
          onOpenFullRegister={() => setViewMode('detailed')}
          onOpenPrint={(slip) => setPrintSlip(slip)}
        />
      ) : (
        <>
          {/* Detailed Cash Register Mode */}
          <Header
            currentCurrency={currentCurrencyCode}
            onSelectCurrency={setCurrentCurrencyCode}
            soundEnabled={soundEnabled}
            onToggleSound={() => setSoundEnabled((prev) => !prev)}
            onOpenQuickInfo={() => setIsQuickInfoOpen(true)}
            onOpenPrintDirect={handleOpenPrintDirect}
            onOpenAndroidModal={() => setIsAndroidModalOpen(true)}
          />

          <div className="max-w-xl mx-auto px-4 mt-3 flex justify-end">
            <button
              onClick={() => setViewMode('quick')}
              className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30 transition flex items-center gap-1.5 shadow-sm"
            >
              <Zap className="w-3.5 h-3.5 text-emerald-400" />
              <span>Back to Quick-UPI Popup</span>
            </button>
          </div>

          <main className="flex-1 pb-16">
            <ModeSelector
              mode={detailedMode}
              onSelectMode={setDetailedMode}
              historyCount={history.length}
            />

            {detailedMode === 'breakdown' && (
              <AmountBreakdown
                currency={currentCurrency}
                onSaveSlip={handleSaveSlip}
                onOpenPrint={(slip) => setPrintSlip(slip)}
              />
            )}

            {detailedMode === 'tally' && (
              <CashTallyCounter
                currency={currentCurrency}
                onSaveSlip={handleSaveSlip}
                onOpenPrint={(slip) => setPrintSlip(slip)}
              />
            )}

            {detailedMode === 'history' && (
              <HistoryList
                slips={history}
                onDeleteSlip={handleDeleteSlip}
                onClearAll={handleClearAllHistory}
                onOpenPrint={(slip) => setPrintSlip(slip)}
              />
            )}
          </main>

          <footer className="py-4 text-center text-xs text-slate-600 border-t border-slate-900">
            <p>QuickCash • Offline-First Cash Denomination Engine • Multi-Currency</p>
          </footer>
        </>
      )}

      {/* Global Modals */}
      <PrintSlipModal slip={printSlip} onClose={() => setPrintSlip(null)} />
      <QuickSettingsModal
        isOpen={isQuickInfoOpen}
        onClose={() => setIsQuickInfoOpen(false)}
      />
      <AndroidInstallModal
        isOpen={isAndroidModalOpen}
        onClose={() => setIsAndroidModalOpen(false)}
      />
    </div>
  )
}

export default App
