import { NextRequest } from 'next/server'
import { generateStockPicks, generateWildCardPicks } from '@/lib/claude'
import { getMultiSnapshots } from '@/lib/alpaca'
import type { UserProfile } from '@/types'

// Tickers to consider based on risk level
const UNIVERSE: Record<string, string[]> = {
  conservative: ['AAPL', 'MSFT', 'JNJ', 'KO', 'PG', 'VZ', 'WMT', 'BRK.B', 'JPM', 'V'],
  moderate: ['NVDA', 'GOOGL', 'AMZN', 'META', 'HD', 'UNH', 'MA', 'LLY', 'AVGO', 'TSLA'],
  aggressive: ['AMD', 'PLTR', 'COIN', 'RBLX', 'SNAP', 'RIVN', 'LCID', 'NIO', 'SMCI', 'IONQ'],
  speculative: ['MSTR', 'SOUN', 'BBAI', 'SERV', 'LIDR', 'ACHR', 'BFLY', 'GFAI', 'AQST', 'MYNZ'],
}

const MOCK_SNAPSHOTS: Record<string, unknown> = {
  AAPL: { price: 189.45, change: 1.2 },
  MSFT: { price: 415.20, change: 0.8 },
  NVDA: { price: 875.30, change: 3.4 },
}

export async function POST(req: NextRequest) {
  try {
    const { profile, wildcard } = await req.json() as { profile: UserProfile; wildcard?: boolean }

    if (!profile) {
      return Response.json({ error: 'Profile required' }, { status: 400 })
    }

    if (wildcard) {
      const picks = await generateWildCardPicks(profile)
      return Response.json({ picks })
    }

    const tickers = UNIVERSE[profile.riskLevel] ?? UNIVERSE.moderate

    let marketData: Record<string, unknown> = MOCK_SNAPSHOTS
    try {
      const snapshots = await getMultiSnapshots(tickers)
      marketData = snapshots
    } catch {
      // Fall back to mock data if Alpaca keys not configured
    }

    const picks = await generateStockPicks(profile, marketData)
    return Response.json({ picks })
  } catch (err) {
    console.error('picks route error:', err)
    return Response.json({ error: 'Failed to generate picks' }, { status: 500 })
  }
}
