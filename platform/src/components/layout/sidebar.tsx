'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard,
  TrendingUp,
  Zap,
  ShieldCheck,
  LineChart,
  User,
  LogOut,
} from 'lucide-react'
import { cn } from '@/lib/utils'

const nav = [
  { href: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { href: '/dashboard/picks', label: 'My Picks', icon: TrendingUp },
  { href: '/dashboard/wildcards', label: 'Wild Cards', icon: Zap },
  { href: '/dashboard/risk', label: 'Risk Analyzer', icon: ShieldCheck },
  { href: '/dashboard/market', label: 'Market', icon: LineChart },
  { href: '/dashboard/profile', label: 'Profile', icon: User },
]

export function Sidebar() {
  const pathname = usePathname()

  return (
    <aside className="fixed inset-y-0 left-0 w-60 flex flex-col border-r border-white/5 bg-[#0b0d0f]">
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 py-5 border-b border-white/5">
        <div className="w-7 h-7 rounded bg-[#00ff88] flex items-center justify-center">
          <span className="text-black font-bold text-xs font-mono">TF</span>
        </div>
        <span className="font-semibold text-[#edeae4] tracking-tight">Trading Floor</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors',
                active
                  ? 'bg-[#00ff88]/10 text-[#00ff88]'
                  : 'text-[#6b8278] hover:text-[#edeae4] hover:bg-white/5'
              )}
            >
              <Icon size={16} />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Beta badge */}
      <div className="px-4 pb-4">
        <div className="rounded-lg border border-[#00ff88]/20 bg-[#00ff88]/5 p-3 text-xs text-[#6b8278]">
          <div className="text-[#00ff88] font-mono font-medium mb-1">PRIVATE BETA</div>
          AI-powered picks. Not financial advice.
        </div>
      </div>
    </aside>
  )
}
