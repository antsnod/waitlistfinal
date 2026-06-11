'use client'

import { LineChart, Line, ResponsiveContainer, Tooltip, YAxis } from 'recharts'
import type { SparklinePoint } from '@/types'

export function Sparkline({
  data,
  positive = true,
  height = 40,
}: {
  data: SparklinePoint[]
  positive?: boolean
  height?: number
}) {
  const color = positive ? '#00ff88' : '#ef4444'

  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 2, right: 2, bottom: 2, left: 2 }}>
        <YAxis domain={['auto', 'auto']} hide />
        <Tooltip
          contentStyle={{
            background: '#0f1214',
            border: '1px solid rgba(255,255,255,0.06)',
            borderRadius: '8px',
            fontSize: '11px',
            color: '#edeae4',
          }}
          formatter={(v) => [`$${Number(v ?? 0).toFixed(2)}`, '']}
          labelFormatter={() => ''}
        />
        <Line
          type="monotone"
          dataKey="price"
          stroke={color}
          strokeWidth={1.5}
          dot={false}
          activeDot={{ r: 3, fill: color }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
