import { NextRequest } from 'next/server'
import { analyzeRisk } from '@/lib/claude'
import { getSnapshot } from '@/lib/alpaca'
import type { UserProfile } from '@/types'

export async function POST(req: NextRequest) {
  try {
    const { symbol, profile } = await req.json() as { symbol: string; profile: UserProfile }

    let stockData: Record<string, unknown> = { symbol, note: 'live data unavailable' }
    try {
      stockData = await getSnapshot(symbol)
    } catch {
      // continue with limited data
    }

    const analysis = await analyzeRisk(symbol, profile, stockData)
    return Response.json({ analysis })
  } catch (err) {
    console.error('risk-score route error:', err)
    return Response.json({ error: 'Failed to analyze risk' }, { status: 500 })
  }
}
