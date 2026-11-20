import React, { useState } from 'react'
import { X, Smartphone, Copy, Check, HardDriveDownload, Sparkles } from 'lucide-react'

interface AndroidInstallModalProps {
  isOpen: boolean
  onClose: () => void
}

export const AndroidInstallModal: React.FC<AndroidInstallModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false)
  const networkUrl = 'http://10.11.254.14:5173/'
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(networkUrl)}&bgcolor=020617&color=10b981`

  if (!isOpen) return null

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(networkUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      //
    }
  }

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
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
              Run on Android Device
            </h3>
            <p className="text-xs text-slate-400">
              Two ways to run QuickCash on your phone
            </p>
          </div>
        </div>

        {/* Method 1: Instant Wi-Fi / PWA install */}
        <div className="space-y-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-emerald-500/30 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-emerald-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Method 1: Instant Wi-Fi Launch (No Setup)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                Fastest
              </span>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-4">
              <div className="p-2 rounded-xl bg-slate-950 border border-slate-800 shrink-0">
                <img
                  src={qrUrl}
                  alt="Scan to open on Android"
                  className="w-32 h-32 rounded-lg"
                />
              </div>

              <div className="space-y-2 text-slate-300 flex-1">
                <p className="leading-relaxed">
                  1. Connect your Android phone to the same Wi-Fi.
                </p>
                <p className="leading-relaxed">
                  2. Scan this QR code with your phone camera, or open:
                </p>
                <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-900 border border-slate-800">
                  <span className="font-mono text-emerald-300 text-xs truncate">
                    {networkUrl}
                  </span>
                  <button
                    onClick={handleCopyUrl}
                    className="p-1 rounded text-slate-400 hover:text-white"
                    title="Copy URL"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <p className="text-slate-400 text-[11px]">
                  3. In Chrome on your phone, tap the <strong>3 dots (⋮) → "Install App"</strong> or <strong>"Add to Home Screen"</strong>. It installs as a real standalone app icon!
                </p>
              </div>
            </div>
          </div>

          {/* Method 2: Direct APK Download */}
          <div className="p-4 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-white uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <HardDriveDownload className="w-3.5 h-3.5 text-blue-400" />
                Direct APK File (Compiled & Ready)
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                3.6 MB
              </span>
            </div>

            <p className="text-slate-400 leading-relaxed">
              Native Android APK compiled with OpenJDK 21 & Android SDK:
            </p>

            <a
              href="/QuickCash.apk"
              download="QuickCash.apk"
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition"
            >
              <HardDriveDownload className="w-4 h-4" />
              <span>Download QuickCash.apk (Direct Install)</span>
            </a>

            <p className="text-[11px] text-slate-500">
              File also saved on PC at: <code className="text-slate-300">QuickCash.apk</code>
            </p>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-emerald-500 text-slate-950 text-xs font-bold hover:bg-emerald-400 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  )
}
