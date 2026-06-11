'use client'

import { useEffect, useState, useCallback } from 'react'
import { useProfileStore } from '@/store/profile'
import { Topbar } from '@/components/layout/topbar'
import { MarketTicker } from '@/components/dashboard/market-ticker'
import { Card } from '@/components/ui/card'
import type { WildCardPick } from '@/types'
import { formatCurrency, formatPercent, riskColor, convictionColor } from '@/lib/utils'
import { Zap, TrendingUp, RefreshCw } from 'lucide-react'

function WildCard({ pick }: { pick: WildCardPick }) {
  return (
    <Card className="hover:border-[#f59e0b]/20 transition-colors">
      <div className="flex items-start gap-4">
        <div className="w-12 h-12 rounded-lg bg-[#f59e0b]/10 border border-[#f59e0b]/20 flex items-center justify-center flex-shrink-0">
          <span className="font-mono font-bold text-sm text-[#f59e0b]">
            {pick.symbol.substring(0, 2)}
          </span>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <span className="font-mono font-bold text-[#edeae4]">{pick.symbol}</span>
            <span className="text-[#6b8278] text-xs">{pick.name}</span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-semibold bg-[#f59e0b]/10 text-[#f59e0b]">
              <Zap size={9} />
              WILD CARD
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 mt-3">
            <div>
              <div className="text-[10px] text-[#6b8278] uppercase tracking-wider mb-1">Catalyst</div>
              <p className="text-xs text-[#edeae4]">{pick.catalyst}</p>
            </div>
            <div>
              <div className="text-[10px] text-[#6b8278] uppercase tracking-wider mb-1">AI Reasoning</div>
              <p className="text-xs text-[#edeae4]">{pick.reasoning}</p>
            </div>
          </div>

          <div className="flex items-center gap-5 mt-3 pt-3 border-t border-white/5">
            <div>
              <div className="text-[10px] text-[#6b8278]">Current</div>
              <div className="font-mono text-sm text-[#edeae4]">{formatCurrency(pick.currentPrice)}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#6b8278]">Target</div>
              <div className="font-mono text-sm text-[#00ff88]">{formatCurrency(pick.targetPrice)}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#6b8278]">Upside</div>
              <div className="font-mono text-sm font-bold text-[#00ff88]">{formatPercent(pick.upside)}</div>
            </div>
            <div>
              <div className="text-[10px] text-[#6b8278]">Conviction</div>
              <div className="font-mono text-sm font-semibold" style={{ color: convictionColor(pick.conviction) }}>
                {pick.conviction}/100
              </div>
            </div>
            <div>
              <div className="text-[10px] text-[#6b8278]">Risk</div>
              <div className="font-mono text-sm font-semibold" style={{ color: riskColor(pick.riskScore) }}>
                {pick.riskScore}/100
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  )
}

export default function WildcardsPage() {
  const profile = useProfileStore((s) => s.profile)
  const [picks, setPicks] = useState<WildCardPick[]>([])
  const [loading, setLoading] = useState(false)

  const fetchWildcards = useCallback(async () => {
    if (!profile) return
    setLoading(true)
    try {
      const res = await fetch('/api/picks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile, wildcard: true }),
      })
      const data = await res.json()
      if (data.picks) setPicks(data.picks)
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [profile])

  useEffect(() => { fetchWildcards() }, [fetchWildcards])

  return (
    <div className="flex flex-col flex-1">
      <MarketTicker />
      <Topbar title="Wild Card Picks" onRefresh={fetchWildcards} />
      <div className="flex-1 p-6 overflow-auto">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-base font-semibold text-[#edeae4]">Algorithm-Discovered Opportunities</h2>
            <p className="text-xs text-[#6b8278] mt-1">
              High-upside picks that most retail investors overlook. Higher risk, higher reward.
            </p>
          </div>
          <button
            onClick={fetchWildcards}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#f59e0b]/10 border border-[#f59e0b]/20 text-[#f59e0b] text-sm hover:bg-[#f59e0b]/20 transition-colors disabled:opacity-50"
          >
            <Zap size={13} />
            {loading ? 'Scanning…' : 'Scan Again'}
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-40 rounded-xl bg-white/5 animate-pulse" />
            ))}
          </div>
        ) : picks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-[#6b8278]">
            <Zap size={32} className="mb-3 opacity-30" />
            <p className="text-sm">No wild cards found yet.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {picks.map((p) => <WildCard key={p.id} pick={p} />)}
          </div>
        )}

        <p className="mt-6 text-xs text-[#6b8278] text-center">
          Wild card picks carry higher risk. Suitable for investors with aggressive or speculative profiles. Not financial advice.
        </p>
      </div>
    </div>
  )
}
