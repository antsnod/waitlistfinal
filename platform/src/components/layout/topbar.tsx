'use client'

import { useProfileStore } from '@/store/profile'
import { RefreshCw } from 'lucide-react'

export function Topbar({ title, onRefresh }: { title: string; onRefresh?: () => void }) {
  const profile = useProfileStore((s) => s.profile)

  return (
    <header className="flex items-center justify-between px-6 py-4 border-b border-white/5">
      <h1 className="text-base font-semibold text-[#edeae4]">{title}</h1>
      <div className="flex items-center gap-4">
        {onRefresh && (
          <button
            onClick={onRefresh}
            className="flex items-center gap-1.5 text-xs text-[#6b8278] hover:text-[#00ff88] transition-colors"
          >
            <RefreshCw size={13} />
            Refresh
          </button>
        )}
        {profile && (
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-[#00ff88]/20 border border-[#00ff88]/30 flex items-center justify-center">
              <span className="text-[#00ff88] text-xs font-mono font-medium">
                {profile.name.charAt(0).toUpperCase()}
              </span>
            </div>
            <span className="text-sm text-[#6b8278]">{profile.name}</span>
          </div>
        )}
      </div>
    </header>
  )
}
