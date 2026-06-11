'use client'

import { useProfileStore } from '@/store/profile'
import { Topbar } from '@/components/layout/topbar'
import { MarketTicker } from '@/components/dashboard/market-ticker'
import { Card } from '@/components/ui/card'
import { useRouter } from 'next/navigation'
import type { RiskLevel } from '@/types'
import { riskColor } from '@/lib/utils'

const RISK_INFO: Record<RiskLevel, { description: string; color: string }> = {
  conservative: { description: 'Blue-chip stocks, dividends, minimal volatility', color: '#00ff88' },
  moderate: { description: 'Mix of growth and stability, some volatility', color: '#34d399' },
  aggressive: { description: 'Growth-focused, higher volatility, longer horizon', color: '#f59e0b' },
  speculative: { description: 'Small-caps, high-risk/high-reward plays', color: '#ef4444' },
}

export default function ProfilePage() {
  const profile = useProfileStore((s) => s.profile)
  const clearProfile = useProfileStore((s) => s.clearProfile)
  const router = useRouter()

  if (!profile) return null

  const riskInfo = RISK_INFO[profile.riskLevel]

  const handleReset = () => {
    clearProfile()
    router.push('/onboarding')
  }

  return (
    <div className="flex flex-col flex-1">
      <MarketTicker />
      <Topbar title="My Profile" />
      <div className="flex-1 p-6 overflow-auto">
        <div className="max-w-2xl mx-auto space-y-5">
          <Card>
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 rounded-xl bg-[#00ff88]/10 border border-[#00ff88]/20 flex items-center justify-center">
                <span className="text-2xl font-bold text-[#00ff88] font-mono">
                  {profile.name.charAt(0).toUpperCase()}
                </span>
              </div>
              <div>
                <div className="text-lg font-semibold text-[#edeae4]">{profile.name}</div>
                <div className="text-sm text-[#6b8278]">{profile.email}</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {[
                { label: 'Risk Level', value: profile.riskLevel, color: riskColor(
                  { conservative: 20, moderate: 45, aggressive: 70, speculative: 90 }[profile.riskLevel]
                ) },
                { label: 'Experience', value: profile.experience, color: '#edeae4' },
                { label: 'Goal', value: profile.investingGoal.replace('_', ' '), color: '#edeae4' },
                { label: 'Time Horizon', value: `${profile.timeHorizon}-term`, color: '#edeae4' },
                { label: 'Initial Capital', value: `$${profile.initialCapital.toLocaleString()}`, color: '#00ff88' },
              ].map(({ label, value, color }) => (
                <div key={label} className="p-3 rounded-lg bg-white/[0.03] border border-white/5">
                  <div className="text-[10px] text-[#6b8278] uppercase tracking-wider mb-1">{label}</div>
                  <div className="text-sm font-semibold capitalize" style={{ color }}>{value}</div>
                </div>
              ))}
            </div>
          </Card>

          {profile.sectors.length > 0 && (
            <Card>
              <div className="text-xs text-[#6b8278] uppercase tracking-wider mb-3">Preferred Sectors</div>
              <div className="flex flex-wrap gap-2">
                {profile.sectors.map((s) => (
                  <span
                    key={s}
                    className="px-3 py-1 rounded-full text-xs border border-[#00ff88]/20 bg-[#00ff88]/5 text-[#00ff88]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </Card>
          )}

          <Card>
            <div className="text-xs text-[#6b8278] uppercase tracking-wider mb-2">Risk Profile Summary</div>
            <p className="text-sm text-[#edeae4]" style={{ color: riskInfo.color }}>
              <strong className="capitalize">{profile.riskLevel}</strong>
            </p>
            <p className="text-xs text-[#6b8278] mt-1">{riskInfo.description}</p>
          </Card>

          <button
            onClick={handleReset}
            className="w-full py-3 rounded-lg border border-red-500/20 bg-red-500/5 text-red-400 text-sm hover:bg-red-500/10 transition-colors"
          >
            Reset Profile & Redo Onboarding
          </button>
        </div>
      </div>
    </div>
  )
}
