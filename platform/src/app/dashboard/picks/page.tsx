'use client'

import { useEffect, useState, useCallback } from 'react'
import { useProfileStore } from '@/store/profile'
import { Topbar } from '@/components/layout/topbar'
import { MarketTicker } from '@/components/dashboard/market-ticker'
import { PicksList } from '@/components/dashboard/picks-list'
import type { StockPick } from '@/types'
import { RefreshCw } from 'lucide-react'

export default function PicksPage() {
  const profile = useProfileStore((s) => s.profile)
  const [picks, setPicks] = useState<StockPick[]>([])
  const [loading, setLoading] = useState(false)
  const [lastFetched, setLastFetched] = useState<Date | null>(null)

  const fetchPicks = useCallback(async () => {
    if (!profile) return
    setLoading(true)
    try {
      const res = await fetch('/api/picks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ profile }),
      })
      const data = await res.json()
      if (data.picks) {
        setPicks(data.picks)
        setLastFetched(new Date())
      }
    } catch {
      // silent
    } finally {
      setLoading(false)
    }
  }, [profile])

  useEffect(() => {
    fetchPicks()
  }, [fetchPicks])

  return (
    <div className="flex flex-col flex-1">
      <MarketTicker />
      <Topbar title="AI Stock Picks" onRefresh={fetchPicks} />
      <div className="flex-1 p-6 overflow-auto">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-base font-semibold text-[#edeae4]">Personalized for your profile</h2>
            {lastFetched && (
              <p className="text-xs text-[#6b8278] mt-1">
                Last updated {lastFetched.toLocaleTimeString()}
              </p>
            )}
          </div>
          <button
            onClick={fetchPicks}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#00ff88]/10 border border-[#00ff88]/20 text-[#00ff88] text-sm hover:bg-[#00ff88]/20 transition-colors disabled:opacity-50"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            {loading ? 'Generating…' : 'Regenerate Picks'}
          </button>
        </div>

        <PicksList picks={picks} loading={loading} />

        <p className="mt-6 text-xs text-[#6b8278] text-center">
          AI-generated picks are for educational purposes only. Not financial advice. Past performance does not guarantee future results.
        </p>
      </div>
    </div>
  )
}
