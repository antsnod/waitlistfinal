'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useProfileStore } from '@/store/profile'

export default function Home() {
  const router = useRouter()
  const profile = useProfileStore((s) => s.profile)

  useEffect(() => {
    if (profile?.onboarded) {
      router.replace('/dashboard')
    } else {
      router.replace('/onboarding')
    }
  }, [profile, router])

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#07080a]">
      <div className="flex items-center gap-2">
        <div className="w-6 h-6 rounded bg-[#00ff88] animate-pulse" />
        <span className="text-[#6b8278] text-sm font-mono">Loading Trading Floor…</span>
      </div>
    </div>
  )
}
