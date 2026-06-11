'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useProfileStore } from '@/store/profile'
import type { UserProfile, RiskLevel } from '@/types'
import { cn } from '@/lib/utils'
import { ArrowRight, ArrowLeft, Check } from 'lucide-react'

const STEPS = ['Who are you', 'Risk tolerance', 'Your goal', 'Sectors', 'Summary']

const SECTORS = [
  'Technology', 'Healthcare', 'Finance', 'Energy', 'Consumer Goods',
  'Industrials', 'Real Estate', 'Utilities', 'Materials', 'Communication',
]

function OptionCard({
  selected,
  onClick,
  children,
  description,
}: {
  selected: boolean
  onClick: () => void
  children: React.ReactNode
  description?: string
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full text-left p-4 rounded-xl border transition-all',
        selected
          ? 'border-[#00ff88]/50 bg-[#00ff88]/8 text-[#edeae4]'
          : 'border-white/8 bg-white/[0.02] text-[#6b8278] hover:border-white/15 hover:text-[#edeae4]'
      )}
    >
      <div className="flex items-center justify-between">
        <span className="font-semibold text-sm">{children}</span>
        {selected && <Check size={14} className="text-[#00ff88]" />}
      </div>
      {description && <p className="text-xs mt-1 opacity-70">{description}</p>}
    </button>
  )
}

export default function OnboardingPage() {
  const router = useRouter()
  const setProfile = useProfileStore((s) => s.setProfile)
  const [step, setStep] = useState(0)

  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [experience, setExperience] = useState<UserProfile['experience']>('beginner')
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('moderate')
  const [goal, setGoal] = useState<UserProfile['investingGoal']>('wealth_building')
  const [timeHorizon, setTimeHorizon] = useState<UserProfile['timeHorizon']>('medium')
  const [capital, setCapital] = useState('')
  const [sectors, setSectors] = useState<string[]>([])

  const toggleSector = (s: string) =>
    setSectors((prev) => prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s])

  const canProceed = [
    name.trim() && email.trim(),
    true,
    true,
    true,
    true,
  ][step]

  const handleFinish = () => {
    const profile: UserProfile = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: email.trim(),
      riskLevel,
      investingGoal: goal,
      timeHorizon,
      experience,
      initialCapital: parseFloat(capital) || 0,
      sectors,
      onboarded: true,
    }
    setProfile(profile)
    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#07080a]">
      <div className="w-full max-w-lg">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-10 justify-center">
          <div className="w-8 h-8 rounded bg-[#00ff88] flex items-center justify-center">
            <span className="text-black font-bold text-xs font-mono">TF</span>
          </div>
          <span className="font-semibold text-[#edeae4] text-lg">Trading Floor</span>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2 mb-8 justify-center">
          {STEPS.map((s, i) => (
            <div key={i} className="flex items-center gap-2">
              <div
                className={cn(
                  'w-2 h-2 rounded-full transition-all',
                  i === step
                    ? 'bg-[#00ff88] scale-125'
                    : i < step
                    ? 'bg-[#00ff88]/50'
                    : 'bg-white/15'
                )}
              />
              {i < STEPS.length - 1 && <div className="w-6 h-px bg-white/10" />}
            </div>
          ))}
        </div>

        {/* Step content */}
        <div className="bg-[#0f1214] rounded-2xl border border-white/6 p-7">
          {step === 0 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-[#edeae4] mb-1">Tell us who you are</h2>
                <p className="text-sm text-[#6b8278]">We&apos;ll personalize everything around you.</p>
              </div>
              <div>
                <label className="text-xs text-[#6b8278] uppercase tracking-wider mb-1.5 block">Full Name</label>
                <input
                  type="text"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/[0.03] border border-white/10 text-[#edeae4] placeholder-[#6b8278] text-sm focus:outline-none focus:border-[#00ff88]/40 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs text-[#6b8278] uppercase tracking-wider mb-1.5 block">Email</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/[0.03] border border-white/10 text-[#edeae4] placeholder-[#6b8278] text-sm focus:outline-none focus:border-[#00ff88]/40 transition-colors"
                />
              </div>
              <div>
                <label className="text-xs text-[#6b8278] uppercase tracking-wider mb-2 block">Experience Level</label>
                <div className="space-y-2">
                  {([
                    { value: 'beginner', label: 'Beginner', desc: 'New to investing' },
                    { value: 'intermediate', label: 'Intermediate', desc: 'Some experience, follow markets' },
                    { value: 'advanced', label: 'Advanced', desc: 'Active trader, comfortable with risk' },
                  ] as const).map(({ value, label, desc }) => (
                    <OptionCard
                      key={value}
                      selected={experience === value}
                      onClick={() => setExperience(value)}
                      description={desc}
                    >
                      {label}
                    </OptionCard>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-[#edeae4] mb-1">What&apos;s your risk tolerance?</h2>
                <p className="text-sm text-[#6b8278]">This shapes every pick we show you.</p>
              </div>
              <div className="space-y-2">
                {([
                  { value: 'conservative', label: 'Conservative', desc: 'Preserve capital, blue-chip stocks, dividends' },
                  { value: 'moderate', label: 'Moderate', desc: 'Balance growth and stability' },
                  { value: 'aggressive', label: 'Aggressive', desc: 'Growth stocks, comfortable with volatility' },
                  { value: 'speculative', label: 'Speculative', desc: 'High-risk, high-reward, small-caps & options' },
                ] as const).map(({ value, label, desc }) => (
                  <OptionCard key={value} selected={riskLevel === value} onClick={() => setRiskLevel(value)} description={desc}>
                    {label}
                  </OptionCard>
                ))}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-[#edeae4] mb-1">What&apos;s your investing goal?</h2>
                <p className="text-sm text-[#6b8278]">Helps us filter picks by objective.</p>
              </div>
              <div className="space-y-2">
                {([
                  { value: 'wealth_building', label: 'Wealth Building', desc: 'Grow long-term wealth' },
                  { value: 'retirement', label: 'Retirement', desc: 'Build a retirement nest egg' },
                  { value: 'income', label: 'Income', desc: 'Dividends and steady cash flow' },
                  { value: 'speculation', label: 'Speculation', desc: 'Opportunistic plays, short-term gains' },
                ] as const).map(({ value, label, desc }) => (
                  <OptionCard key={value} selected={goal === value} onClick={() => setGoal(value)} description={desc}>
                    {label}
                  </OptionCard>
                ))}
              </div>
              <div>
                <label className="text-xs text-[#6b8278] uppercase tracking-wider mb-2 block">Time Horizon</label>
                <div className="grid grid-cols-3 gap-2">
                  {(['short', 'medium', 'long'] as const).map((t) => (
                    <OptionCard key={t} selected={timeHorizon === t} onClick={() => setTimeHorizon(t)}>
                      {t.charAt(0).toUpperCase() + t.slice(1)}-term
                    </OptionCard>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs text-[#6b8278] uppercase tracking-wider mb-1.5 block">Starting Capital (optional)</label>
                <input
                  type="number"
                  placeholder="e.g. 10000"
                  value={capital}
                  onChange={(e) => setCapital(e.target.value)}
                  className="w-full px-4 py-3 rounded-lg bg-white/[0.03] border border-white/10 text-[#edeae4] placeholder-[#6b8278] text-sm focus:outline-none focus:border-[#00ff88]/40 transition-colors"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-[#edeae4] mb-1">Any sector preferences?</h2>
                <p className="text-sm text-[#6b8278]">Optional — we&apos;ll weight picks toward these sectors.</p>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {SECTORS.map((s) => (
                  <OptionCard
                    key={s}
                    selected={sectors.includes(s)}
                    onClick={() => toggleSector(s)}
                  >
                    {s}
                  </OptionCard>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-xl font-semibold text-[#edeae4] mb-1">You&apos;re all set, {name.split(' ')[0]}!</h2>
                <p className="text-sm text-[#6b8278]">Here&apos;s your investor profile.</p>
              </div>
              <div className="space-y-2">
                {[
                  { label: 'Risk Level', value: riskLevel },
                  { label: 'Goal', value: goal.replace('_', ' ') },
                  { label: 'Horizon', value: `${timeHorizon}-term` },
                  { label: 'Experience', value: experience },
                  ...(capital ? [{ label: 'Capital', value: `$${parseFloat(capital).toLocaleString()}` }] : []),
                  ...(sectors.length ? [{ label: 'Sectors', value: sectors.join(', ') }] : []),
                ].map(({ label, value }) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-white/5 last:border-0">
                    <span className="text-xs text-[#6b8278] uppercase tracking-wider">{label}</span>
                    <span className="text-sm text-[#edeae4] capitalize">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between mt-5">
          {step > 0 ? (
            <button
              onClick={() => setStep((s) => s - 1)}
              className="flex items-center gap-2 text-sm text-[#6b8278] hover:text-[#edeae4] transition-colors"
            >
              <ArrowLeft size={14} />
              Back
            </button>
          ) : <div />}

          {step < STEPS.length - 1 ? (
            <button
              onClick={() => setStep((s) => s + 1)}
              disabled={!canProceed}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#00ff88] text-black font-semibold text-sm hover:bg-[#00cc6a] transition-colors disabled:opacity-40"
            >
              Continue
              <ArrowRight size={14} />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="flex items-center gap-2 px-6 py-2.5 rounded-lg bg-[#00ff88] text-black font-semibold text-sm hover:bg-[#00cc6a] transition-colors"
            >
              Enter Trading Floor
              <ArrowRight size={14} />
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
