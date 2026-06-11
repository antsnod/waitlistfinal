'use client'

import { useState } from 'react'
import type { StockPick } from '@/types'
import { formatCurrency, formatPercent, riskColor, convictionColor } from '@/lib/utils'
import { TrendingUp, TrendingDown, Minus, ChevronDown, ChevronUp } from 'lucide-react'
import { Card } from '@/components/ui/card'

function ActionBadge({ action }: { action: StockPick['action'] }) {
  const config = {
    BUY: { color: '#00ff88', bg: 'rgba(0,255,136,0.1)', icon: TrendingUp },
    SELL: { color: '#ef4444', bg: 'rgba(239,68,68,0.1)', icon: TrendingDown },
    WATCH: { color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: Minus },
  }[action]
  const Icon = config.icon
  return (
    <span
      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-mono font-semibold"
      style={{ color: config.color, background: config.bg }}
    >
      <Icon size={10} />
      {action}
    </span>
  )
}

function PickCard({ pick }: { pick: StockPick }) {
  const [expanded, setExpanded] = useState(false)
  const upside = ((pick.targetPrice - pick.currentPrice) / pick.currentPrice) * 100

  return (
    <Card className="hover:border-white/10 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3 flex-1 min-w-0">
          <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
            <span className="font-mono font-bold text-xs text-[#edeae4]">
              {pick.symbol.substring(0, 2)}
            </span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono font-semibold text-[#edeae4]">{pick.symbol}</span>
              <ActionBadge action={pick.action} />
              <span className="text-xs text-[#6b8278]">{pick.sector}</span>
            </div>
            <div className="text-xs text-[#6b8278] mt-0.5 truncate">{pick.name}</div>
          </div>
        </div>

        <div className="flex items-center gap-5 flex-shrink-0 text-right">
          <div>
            <div className="text-xs text-[#6b8278] mb-0.5">Current</div>
            <div className="font-mono text-sm text-[#edeae4]">{formatCurrency(pick.currentPrice)}</div>
          </div>
          <div>
            <div className="text-xs text-[#6b8278] mb-0.5">Target</div>
            <div
              className="font-mono text-sm"
              style={{ color: upside >= 0 ? '#00ff88' : '#ef4444' }}
            >
              {formatCurrency(pick.targetPrice)}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6b8278] mb-0.5">Upside</div>
            <div
              className="font-mono text-sm font-semibold"
              style={{ color: upside >= 0 ? '#00ff88' : '#ef4444' }}
            >
              {formatPercent(upside)}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6b8278] mb-0.5">Conviction</div>
            <div className="font-mono text-sm font-semibold" style={{ color: convictionColor(pick.conviction) }}>
              {pick.conviction}
            </div>
          </div>
          <div>
            <div className="text-xs text-[#6b8278] mb-0.5">Risk</div>
            <div className="font-mono text-sm font-semibold" style={{ color: riskColor(pick.riskScore) }}>
              {pick.riskScore}
            </div>
          </div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="text-[#6b8278] hover:text-[#edeae4] transition-colors"
          >
            {expanded ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-4 pt-4 border-t border-white/5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-xs text-[#6b8278] mb-1 uppercase tracking-wider">AI Reasoning</div>
              <p className="text-sm text-[#edeae4] leading-relaxed">{pick.reasoning}</p>
            </div>
            <div>
              <div className="text-xs text-[#6b8278] mb-2 uppercase tracking-wider">Profile Match</div>
              <div className="flex items-center gap-2">
                <div className="flex-1 h-1.5 rounded-full bg-white/10">
                  <div
                    className="h-1.5 rounded-full transition-all"
                    style={{ width: `${pick.matchScore}%`, background: '#00ff88' }}
                  />
                </div>
                <span className="text-xs font-mono text-[#00ff88]">{pick.matchScore}%</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </Card>
  )
}

export function PicksList({ picks, loading }: { picks: StockPick[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-20 rounded-xl bg-white/5 animate-pulse" />
        ))}
      </div>
    )
  }

  if (picks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-[#6b8278]">
        <TrendingUp size={32} className="mb-3 opacity-30" />
        <p className="text-sm">No picks generated yet.</p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {picks.map((pick) => (
        <PickCard key={pick.id} pick={pick} />
      ))}
    </div>
  )
}
