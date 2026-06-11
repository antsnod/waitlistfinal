'use client'

import { riskColor } from '@/lib/utils'

export function RiskMeter({ score, label }: { score: number; label: string }) {
  const color = riskColor(score)
  const angle = (score / 100) * 180 - 90 // -90 to +90 degrees

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Semicircle gauge */}
      <div className="relative w-32 h-16 overflow-hidden">
        <svg viewBox="0 0 120 60" className="w-full h-full">
          {/* Track */}
          <path d="M 10 55 A 50 50 0 0 1 110 55" stroke="#1a2420" strokeWidth="8" fill="none" strokeLinecap="round" />
          {/* Fill */}
          <path
            d="M 10 55 A 50 50 0 0 1 110 55"
            stroke={color}
            strokeWidth="8"
            fill="none"
            strokeLinecap="round"
            strokeDasharray={`${(score / 100) * 157} 157`}
            style={{ filter: `drop-shadow(0 0 4px ${color})` }}
          />
          {/* Needle */}
          <line
            x1="60"
            y1="55"
            x2={60 + 35 * Math.cos((angle * Math.PI) / 180)}
            y2={55 + 35 * Math.sin((angle * Math.PI) / 180)}
            stroke={color}
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx="60" cy="55" r="3" fill={color} />
        </svg>
      </div>
      <div className="text-center">
        <div className="font-mono text-2xl font-bold" style={{ color }}>{score}</div>
        <div className="text-xs uppercase tracking-wider font-medium" style={{ color }}>{label}</div>
      </div>
    </div>
  )
}
