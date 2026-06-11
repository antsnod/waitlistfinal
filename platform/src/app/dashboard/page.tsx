'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { useProfileStore } from '@/store/profile'
import { Topbar } from '@/components/layout/topbar'
import { MarketTicker } from '@/components/dashboard/market-ticker'
import { Card, CardHeader, CardTitle } from '@/components/ui/card'
import { TrendingUp, Zap, ShieldCheck, ArrowRight, RefreshCw } from 'lucide-react'
import type { StockPick, WildCardPick } from '@/types'
import { formatCurrency, formatPercent, riskColor, convictionColor } from '@/lib/utils'
import Link from 'next/link'

function MiniPick({ pick }: { pick: StockPick }) {
  const upside = ((pick.targetPrice - pick.currentPrice) / pick.currentPrice) * 100
  return (
    <div className="flex items-center justify-between py-2.5 border-b border-white/5 last:border-0">
      <div className="flex items-center gap-2.5">
        <div className="w-7 h-7 rounded bg-white/5 flex items-center justify-center">
          <span className="font-mono text-[10px] font-bold text-[#edeae4]">{pick.symbol.substring(0, 2)}</span>
        </div>
        <div>
          <div className="font-mono text-sm font-semibold text-[#edeae4]">{pick.symbol}</div>
          <div className="text-[10px] text-[#6b8278]">{pick.action}</div>
        </div>
      </div>
      <div className="text-right">
        <div className="font-mono text-sm" style={{ color: upside >= 0 ? '#00ff88' : '#ef4444' }}>
          {formatPercent(upside)}
        </div>
        <div className="text-[10px] text-[#6b8278]">{formatCurrency(pick.currentPrice)}</div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  const router = useRouter()
  const profile = useProfileStore((s) => s.profile)
  const [picks, setPicks] = useState<StockPick[]>([])
  const [wildcards, setWildcards] = useState<WildCardPick[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    if (!profile) {
      router.push('/onboarding')
    }
  }, [profile, router])

  const fetchPicks = async () => {
    if (!profile) return
    setRefreshing(true)
    try {
      const [picksRes, wcRes] = await Promise.all([
        fetch('/api/picks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profile }),
        }),
        fetch('/api/picks', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profile, wildcard: true }),
        }),
      ])
      const picksData = await picksRes.json()
      const wcData = await wcRes.json()
      if (picksData.picks) setPicks(picksData.picks)
      if (wcData.picks) setWildcards(wcData.picks)
    } catch {
      // silent fail
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    if (profile) fetchPicks()
  }, [profile])

  if (!profile) return null

  const riskMap: Record<string, string> = {
    conservative: 'Conservative',
    moderate: 'Moderate',
    aggressive: 'Aggressive',
    speculative: 'Speculative',
  }

  return (
    <div className="flex flex-col flex-1">
      <MarketTicker />
      <Topbar
        title="Dashboard"
        onRefresh={fetchPicks}
      />
      <div className="flex-1 p-6 overflow-auto">
        {/* Welcome Banner */}
        <div className="rounded-xl border border-[#00ff88]/20 bg-gradient-to-r from-[#00ff88]/5 to-transparent p-5 mb-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#edeae4]">
                Welcome back, {profile.name.split(' ')[0]}
              </h2>
              <p className="text-sm text-[#6b8278] mt-1">
                Profile:{' '}
                <span className="text-[#00ff88] font-mono">{riskMap[profile.riskLevel]}</span>
                {' · '}
                Goal: <span className="text-[#edeae4]">{profile.investingGoal.replace('_', ' ')}</span>
                {' · '}
                Horizon: <span className="text-[#edeae4]">{profile.timeHorizon}-term</span>
              </p>
            </div>
            {refreshing && (
              <div className="flex items-center gap-2 text-xs text-[#6b8278]">
                <RefreshCw size={12} className="animate-spin" />
                Generating picks…
              </div>
            )}
          </div>
        </div>

        {/* 3-column grid */}
        <div className="grid grid-cols-3 gap-5">
          {/* AI Picks */}
          <div className="col-span-2">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp size={14} className="text-[#00ff88]" />
                    <CardTitle>AI Stock Picks</CardTitle>
                  </div>
                  <Link
                    href="/dashboard/picks"
                    className="text-xs text-[#6b8278] hover:text-[#00ff88] flex items-center gap-1 transition-colors"
                  >
                    View all <ArrowRight size={11} />
                  </Link>
                </div>
              </CardHeader>
              {loading ? (
                <div className="space-y-2">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="h-12 rounded bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : (
                picks.slice(0, 5).map((p) => <MiniPick key={p.id} pick={p} />)
              )}
            </Card>
          </div>

          {/* Right column */}
          <div className="space-y-5">
            {/* Wild Cards */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Zap size={14} className="text-[#f59e0b]" />
                  <CardTitle>Wild Cards</CardTitle>
                </div>
              </CardHeader>
              {loading ? (
                <div className="space-y-2">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-10 rounded bg-white/5 animate-pulse" />
                  ))}
                </div>
              ) : (
                wildcards.slice(0, 3).map((p) => <MiniPick key={p.id} pick={p} />)
              )}
              <Link
                href="/dashboard/wildcards"
                className="mt-3 text-xs text-[#6b8278] hover:text-[#f59e0b] flex items-center gap-1 transition-colors"
              >
                Explore wildcards <ArrowRight size={11} />
              </Link>
            </Card>

            {/* Risk Profile */}
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <ShieldCheck size={14} className="text-[#00ff88]" />
                  <CardTitle>Risk Profile</CardTitle>
                </div>
              </CardHeader>
              <div className="space-y-2">
                {(['conservative', 'moderate', 'aggressive', 'speculative'] as const).map((level) => (
                  <div key={level} className="flex items-center justify-between">
                    <span className="text-xs text-[#6b8278] capitalize">{level}</span>
                    <div
                      className="text-xs font-mono px-1.5 py-0.5 rounded"
                      style={
                        level === profile.riskLevel
                          ? { color: '#00ff88', background: 'rgba(0,255,136,0.1)' }
                          : { color: '#6b8278' }
                      }
                    >
                      {level === profile.riskLevel ? '● Active' : '○'}
                    </div>
                  </div>
                ))}
              </div>
              <Link
                href="/dashboard/risk"
                className="mt-3 text-xs text-[#6b8278] hover:text-[#00ff88] flex items-center gap-1 transition-colors"
              >
                Analyze a stock <ArrowRight size={11} />
              </Link>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
