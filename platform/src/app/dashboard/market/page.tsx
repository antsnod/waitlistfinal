'use client'

import { useEffect, useState } from 'react'
import { Topbar } from '@/components/layout/topbar'
import { MarketTicker } from '@/components/dashboard/market-ticker'
import { Card } from '@/components/ui/card'
import { formatCurrency, formatPercent } from '@/lib/utils'
import { TrendingUp, TrendingDown } from 'lucide-react'

const SYMBOLS = ['SPY', 'QQQ', 'AAPL', 'MSFT', 'NVDA', 'GOOGL', 'AMZN', 'META', 'TSLA', 'AMD', 'PLTR', 'COIN']

interface MarketItem {
  symbol: string
  price: number
  change: number
  changePercent: number
  volume: number
  high: number
  low: number
}

export default function MarketPage() {
  const [items, setItems] = useState<MarketItem[]>([])
  const [loading, setLoading] = useState(true)

  const fetchMarket = async () => {
    setLoading(true)
    try {
      const res = await fetch(`/api/market?symbols=${SYMBOLS.join(',')}`)
      const { snapshots } = await res.json()
      if (!snapshots) return
      const parsed: MarketItem[] = SYMBOLS.map((s) => {
        const snap = snapshots[s] ?? {}
        const price = snap?.latestTrade?.p ?? snap?.dailyBar?.c ?? 0
        const prevClose = snap?.prevDailyBar?.c ?? price
        const change = price - prevClose
        return {
          symbol: s,
          price,
          change,
          changePercent: prevClose ? (change / prevClose) * 100 : 0,
          volume: snap?.dailyBar?.v ?? 0,
          high: snap?.dailyBar?.h ?? price,
          low: snap?.dailyBar?.l ?? price,
        }
      })
      setItems(parsed)
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchMarket() }, [])

  return (
    <div className="flex flex-col flex-1">
      <MarketTicker />
      <Topbar title="Market Overview" onRefresh={fetchMarket} />
      <div className="flex-1 p-6 overflow-auto">
        <Card>
          <table className="w-full">
            <thead>
              <tr className="text-[10px] text-[#6b8278] uppercase tracking-wider border-b border-white/5">
                <th className="text-left pb-3">Symbol</th>
                <th className="text-right pb-3">Price</th>
                <th className="text-right pb-3">Change</th>
                <th className="text-right pb-3">% Change</th>
                <th className="text-right pb-3">Day High</th>
                <th className="text-right pb-3">Day Low</th>
                <th className="text-right pb-3">Volume</th>
              </tr>
            </thead>
            <tbody>
              {loading
                ? Array.from({ length: 12 }).map((_, i) => (
                    <tr key={i}>
                      {Array.from({ length: 7 }).map((_, j) => (
                        <td key={j} className="py-3 pr-4">
                          <div className="h-4 rounded bg-white/5 animate-pulse" />
                        </td>
                      ))}
                    </tr>
                  ))
                : items.map((item) => (
                    <tr
                      key={item.symbol}
                      className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-3 pr-4">
                        <span className="font-mono font-semibold text-sm text-[#edeae4]">{item.symbol}</span>
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <span className="font-mono text-sm text-[#edeae4]">{formatCurrency(item.price)}</span>
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <span
                          className="font-mono text-sm inline-flex items-center gap-1 justify-end"
                          style={{ color: item.change >= 0 ? '#00ff88' : '#ef4444' }}
                        >
                          {item.change >= 0 ? <TrendingUp size={11} /> : <TrendingDown size={11} />}
                          {formatCurrency(Math.abs(item.change))}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <span
                          className="font-mono text-sm"
                          style={{ color: item.changePercent >= 0 ? '#00ff88' : '#ef4444' }}
                        >
                          {formatPercent(item.changePercent)}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <span className="font-mono text-sm text-[#6b8278]">{formatCurrency(item.high)}</span>
                      </td>
                      <td className="py-3 pr-4 text-right">
                        <span className="font-mono text-sm text-[#6b8278]">{formatCurrency(item.low)}</span>
                      </td>
                      <td className="py-3 text-right">
                        <span className="font-mono text-xs text-[#6b8278]">
                          {item.volume >= 1e6
                            ? `${(item.volume / 1e6).toFixed(1)}M`
                            : item.volume >= 1e3
                            ? `${(item.volume / 1e3).toFixed(0)}K`
                            : item.volume}
                        </span>
                      </td>
                    </tr>
                  ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  )
}
