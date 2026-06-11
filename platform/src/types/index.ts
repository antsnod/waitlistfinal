export type RiskLevel = 'conservative' | 'moderate' | 'aggressive' | 'speculative'

export interface UserProfile {
  id: string
  name: string
  email: string
  riskLevel: RiskLevel
  investingGoal: 'wealth_building' | 'retirement' | 'income' | 'speculation'
  timeHorizon: 'short' | 'medium' | 'long'
  experience: 'beginner' | 'intermediate' | 'advanced'
  initialCapital: number
  sectors: string[]
  onboarded: boolean
}

export interface StockQuote {
  symbol: string
  price: number
  change: number
  changePercent: number
  volume: number
  high: number
  low: number
  open: number
  previousClose: number
  timestamp: string
}

export interface SparklinePoint {
  time: string
  price: number
}

export interface StockPick {
  id: string
  symbol: string
  name: string
  action: 'BUY' | 'SELL' | 'WATCH'
  conviction: number // 0-100
  reasoning: string
  riskScore: number // 0-100, higher = riskier
  targetPrice: number
  currentPrice: number
  sector: string
  sparkline: SparklinePoint[]
  generatedAt: string
  matchScore: number // how well it matches user profile, 0-100
}

export interface WildCardPick extends StockPick {
  catalyst: string
  upside: number // percentage
}

export interface RiskAnalysis {
  symbol: string
  score: number // 0-100, higher = riskier vs user profile
  label: 'safe' | 'caution' | 'risky' | 'high-risk'
  profileAlignment: number // 0-100
  factors: { name: string; impact: 'positive' | 'negative' | 'neutral'; weight: number }[]
  verdict: string
}

export interface PortfolioPosition {
  symbol: string
  name: string
  shares: number
  avgCost: number
  currentPrice: number
  value: number
  gainLoss: number
  gainLossPercent: number
}
