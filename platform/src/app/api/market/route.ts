import { NextRequest } from 'next/server'
import { getMultiSnapshots, getBars } from '@/lib/alpaca'

const DEFAULT_WATCHLIST = ['AAPL', 'MSFT', 'NVDA', 'GOOGL', 'AMZN', 'META', 'TSLA', 'SPY', 'QQQ']

// Fallback mock data when Alpaca is not configured
function mockSnapshots(symbols: string[]) {
  const base: Record<string, number> = {
    AAPL: 189.45, MSFT: 415.20, NVDA: 875.30, GOOGL: 178.90,
    AMZN: 198.70, META: 512.40, TSLA: 224.60, SPY: 538.20, QQQ: 465.80,
  }
  return Object.fromEntries(
    symbols.map((s) => [
      s,
      {
        latestTrade: { p: base[s] ?? 100 + Math.random() * 50 },
        dailyBar: {
          c: base[s] ?? 100,
          o: (base[s] ?? 100) * (1 - 0.01 + Math.random() * 0.02),
          h: (base[s] ?? 100) * 1.015,
          l: (base[s] ?? 100) * 0.985,
          v: Math.floor(20e6 + Math.random() * 30e6),
        },
        prevDailyBar: { c: (base[s] ?? 100) * (0.99 + Math.random() * 0.02) },
      },
    ])
  )
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const symbolsParam = searchParams.get('symbols')
  const symbols = symbolsParam ? symbolsParam.split(',') : DEFAULT_WATCHLIST

  try {
    const snapshots = await getMultiSnapshots(symbols)
    return Response.json({ snapshots, source: 'alpaca' })
  } catch {
    return Response.json({ snapshots: mockSnapshots(symbols), source: 'mock' })
  }
}

export async function POST(req: NextRequest) {
  const { symbol, timeframe = '1Day', limit = 30 } = await req.json()
  try {
    const bars = await getBars(symbol, timeframe, limit)
    return Response.json({ bars, source: 'alpaca' })
  } catch {
    // Generate mock bars
    const bars = Array.from({ length: limit }, (_, i) => {
      const base = 150
      const price = base + Math.sin(i / 3) * 10 + Math.random() * 5
      return {
        t: new Date(Date.now() - (limit - i) * 86400000).toISOString(),
        o: price - Math.random(),
        h: price + Math.random() * 2,
        l: price - Math.random() * 2,
        c: price,
        v: Math.floor(10e6 + Math.random() * 20e6),
      }
    })
    return Response.json({ bars: { bars: { [symbol]: bars } }, source: 'mock' })
  }
}
