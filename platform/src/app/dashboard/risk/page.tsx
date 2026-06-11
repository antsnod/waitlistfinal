'use client'

import { useState } from 'react'
import { useProfileStore } from '@/store/profile'
import { Topbar } from '@/components/layout/topbar'
import { MarketTicker } from '@/components/dashboard/market-ticker'
import { Card } from '@/components/ui/card'
import { RiskMeter } from '@/components/dashboard/risk-meter'
import type { RiskAnalysis } from '@/types'
import { riskColor } from '@/lib/utils'
import { ShieldCheck, Search } from 'lucide-react'

export default function RiskPage() {
  const profile = useProfileStore((s) => s.profile)
  const [symbol, setSymbol] = useState('')
  const [analysis, setAnalysis] = useState<RiskAnalysis | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const analyze = async () => {
    if (!profile || !symbol.trim()) return
    setLoading(true)
    setError('')
    setAnalysis(null)
    try {
      const res = await fetch('/api/risk-score', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ symbol: symbol.trim().toUpperCase(), profile }),
      })
      const data = await res.json()
      if (data.analysis) {
        setAnalysis(data.analysis)
      } else {
        setError(data.error ?? 'Analysis failed')
      }
    } catch {
      setError('Network error. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col flex-1">
      <MarketTicker />
      <Topbar title="Risk Analyzer" />
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-base font-semibold text-[#edeae4] mb-1">Score a stock against your profile</h2>
          <p className="text-xs text-[#6b8278] mb-6">
            Enter any ticker and we&apos;ll score how risky it is for YOUR specific investment profile.
          </p>

          {/* Search */}
          <div className="flex gap-3 mb-6">
            <div className="flex-1 relative">
              <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#6b8278]" />
              <input
                type="text"
                placeholder="Enter ticker symbol (e.g. TSLA)"
                value={symbol}
                onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                onKeyDown={(e) => e.key === 'Enter' && analyze()}
                className="w-full pl-9 pr-4 py-3 rounded-lg bg-[#0f1214] border border-white/10 text-[#edeae4] placeholder-[#6b8278] text-sm font-mono focus:outline-none focus:border-[#00ff88]/40 transition-colors"
              />
            </div>
            <button
              onClick={analyze}
              disabled={loading || !symbol.trim()}
              className="px-6 py-3 rounded-lg bg-[#00ff88] text-black font-semibold text-sm hover:bg-[#00cc6a] transition-colors disabled:opacity-50"
            >
              {loading ? 'Analyzing…' : 'Analyze'}
            </button>
          </div>

          {error && (
            <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm mb-5">
              {error}
            </div>
          )}

          {analysis && (
            <div className="space-y-5">
              {/* Score card */}
              <Card>
                <div className="flex items-center gap-8">
                  <RiskMeter score={analysis.score} label={analysis.label} />
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-mono font-bold text-xl text-[#edeae4]">{analysis.symbol}</span>
                      <span
                        className="px-2 py-0.5 rounded text-xs font-mono font-semibold uppercase"
                        style={{
                          color: riskColor(analysis.score),
                          background: `${riskColor(analysis.score)}20`,
                        }}
                      >
                        {analysis.label}
                      </span>
                    </div>
                    <p className="text-sm text-[#edeae4] mb-3">{analysis.verdict}</p>
                    <div>
                      <div className="text-[10px] text-[#6b8278] uppercase tracking-wider mb-1">
                        Profile Alignment
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 rounded-full bg-white/10">
                          <div
                            className="h-1.5 rounded-full"
                            style={{
                              width: `${analysis.profileAlignment}%`,
                              background: '#00ff88',
                            }}
                          />
                        </div>
                        <span className="text-xs font-mono text-[#00ff88]">{analysis.profileAlignment}%</span>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>

              {/* Factors */}
              <Card>
                <div className="text-xs text-[#6b8278] uppercase tracking-wider mb-4 flex items-center gap-2">
                  <ShieldCheck size={12} />
                  Risk Factors
                </div>
                <div className="space-y-3">
                  {analysis.factors.map((f, i) => (
                    <div key={i} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className="text-xs"
                          style={{
                            color:
                              f.impact === 'positive'
                                ? '#00ff88'
                                : f.impact === 'negative'
                                ? '#ef4444'
                                : '#6b8278',
                          }}
                        >
                          {f.impact === 'positive' ? '▲' : f.impact === 'negative' ? '▼' : '–'}
                        </span>
                        <span className="text-sm text-[#edeae4]">{f.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 rounded-full bg-white/10">
                          <div
                            className="h-1.5 rounded-full"
                            style={{
                              width: `${f.weight}%`,
                              background:
                                f.impact === 'positive'
                                  ? '#00ff88'
                                  : f.impact === 'negative'
                                  ? '#ef4444'
                                  : '#6b8278',
                            }}
                          />
                        </div>
                        <span className="text-xs font-mono text-[#6b8278] w-8 text-right">
                          {f.weight}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
