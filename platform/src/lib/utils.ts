import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number, decimals = 2) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value)
}

export function formatPercent(value: number, decimals = 2) {
  const sign = value >= 0 ? '+' : ''
  return `${sign}${value.toFixed(decimals)}%`
}

export function formatNumber(value: number) {
  if (value >= 1e9) return `${(value / 1e9).toFixed(1)}B`
  if (value >= 1e6) return `${(value / 1e6).toFixed(1)}M`
  if (value >= 1e3) return `${(value / 1e3).toFixed(1)}K`
  return value.toFixed(0)
}

export function riskColor(score: number) {
  if (score <= 30) return '#00ff88'
  if (score <= 60) return '#f59e0b'
  if (score <= 80) return '#f97316'
  return '#ef4444'
}

export function riskLabel(score: number): 'safe' | 'caution' | 'risky' | 'high-risk' {
  if (score <= 30) return 'safe'
  if (score <= 60) return 'caution'
  if (score <= 80) return 'risky'
  return 'high-risk'
}

export function convictionColor(conviction: number) {
  if (conviction >= 80) return '#00ff88'
  if (conviction >= 60) return '#34d399'
  if (conviction >= 40) return '#f59e0b'
  return '#6b8278'
}
