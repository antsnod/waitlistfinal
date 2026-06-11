'use client'

import { useEffect, useState } from 'react'
import { TrendingUp, TrendingDown } from 'lucide-react'
import { formatCurrency, formatPercent } from '@/lib/utils'

interface TickerItem {
  symbol: string
  price: number
  change: number
  changePercent: number
}

function parsePrices(snapshots: Record<string, Record<string, Record<string, number>>>, symbols: string[]): TickerItem[] {
  return symbols.map((symbol) => {
    const snap = snapshots[symbol] ?? {}
    const price = snap?.latestTrade?.p ?? snap?.dailyBar?.c ?? 0
    const prevClose = snap?.prevDailyBar?.c ?? price
    const change = price - prevClose
    const changePercent = prevClose ? (change / prevClose) * 100 : 0
    return { symbol, price, change, changePercent }
  })
}

const SYMBOLS = ['SPY', 'QQQ', 'AAPL', 'NVDA', 'TSLA', 'MSFT', 'META', 'AMZN', 'GOOGL']

export function MarketTicker() {
  const [items, setItems] = useState<TickerItem[]>([])

  useEffect(() => {
    fetch(`/api/market?symbols=${SYMBOLS.join(',')}`)
      .then((r) => r.json())
      .then(({ snapshots }) => {
        if (snapshots) setItems(parsePrices(snapshots, SYMBOLS))
      })
      .catch(() => {
        // silent fail — ticker is decorative
      })
  }, [])

  if (items.length === 0) return null

  return (
    <div className="overflow-hidden bg-[#0b0d0f] border-b border-white/5">
      <div className="flex animate-[slide_30s_linear_infinite] whitespace-nowrap">
        {[...items, ...items].map((item, i) => (
          <div key={i} className="inline-flex items-center gap-2 px-5 py-2 border-r border-white/5">
            <span className="text-xs font-mono font-semibold text-[#edeae4]">{item.symbol}</span>
            <span className="text-xs font-mono text-[#6b8278]">{formatCurrency(item.price)}</span>
            <span
              className="text-xs font-mono inline-flex items-center gap-0.5"
              style={{ color: item.changePercent >= 0 ? '#00ff88' : '#ef4444' }}
            >
              {item.changePercent >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
              {formatPercent(item.changePercent)}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
