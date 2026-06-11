import Anthropic from '@anthropic-ai/sdk'
import type { UserProfile, StockPick, RiskAnalysis, WildCardPick } from '@/types'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function generateStockPicks(
  profile: UserProfile,
  marketData: Record<string, unknown>
): Promise<StockPick[]> {
  const prompt = `You are a retail investment advisor for Trading Floor. Analyze the following investor profile and market data, then generate 5 personalized stock picks.

INVESTOR PROFILE:
- Risk Level: ${profile.riskLevel}
- Goal: ${profile.investingGoal}
- Time Horizon: ${profile.timeHorizon}
- Experience: ${profile.experience}
- Capital: $${profile.initialCapital.toLocaleString()}
- Preferred Sectors: ${profile.sectors.join(', ') || 'No preference'}

MARKET SNAPSHOT:
${JSON.stringify(marketData, null, 2)}

Return ONLY a valid JSON array of 5 stock picks. Each pick must have this exact shape:
{
  "id": "unique-string",
  "symbol": "TICKER",
  "name": "Company Name",
  "action": "BUY" | "SELL" | "WATCH",
  "conviction": 0-100,
  "reasoning": "2-3 sentence explanation",
  "riskScore": 0-100,
  "targetPrice": number,
  "currentPrice": number,
  "sector": "sector name",
  "matchScore": 0-100,
  "generatedAt": "ISO timestamp"
}

Rules:
- Match picks to risk level: conservative = blue chips, aggressive = growth, speculative = small caps
- riskScore must align with profile.riskLevel
- matchScore reflects how well the pick aligns with the profile
- Be specific and actionable`

  const msg = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 2048,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = msg.content[0].type === 'text' ? msg.content[0].text : ''
  const jsonMatch = text.match(/\[[\s\S]*\]/)
  if (!jsonMatch) throw new Error('Claude returned no JSON array')
  return JSON.parse(jsonMatch[0])
}

export async function generateWildCardPicks(
  profile: UserProfile
): Promise<WildCardPick[]> {
  const prompt = `You are a Trading Floor algorithm that finds unconventional investment opportunities for retail investors.

INVESTOR PROFILE:
- Risk Level: ${profile.riskLevel}
- Experience: ${profile.experience}
- Preferred Sectors: ${profile.sectors.join(', ') || 'Any'}

Generate 3 "wild card" picks — high-upside, algorithm-discovered opportunities that most retail investors miss. These can be small-cap, sector rotations, or contrarian plays.

Return ONLY a valid JSON array of 3 picks with this exact shape:
{
  "id": "unique-string",
  "symbol": "TICKER",
  "name": "Company Name",
  "action": "BUY",
  "conviction": 0-100,
  "reasoning": "2-3 sentences",
  "riskScore": 0-100,
  "targetPrice": number,
  "currentPrice": number,
  "sector": "sector",
  "matchScore": 0-100,
  "generatedAt": "ISO timestamp",
  "catalyst": "What specific catalyst drives the opportunity",
  "upside": percentage upside number
}`

  const msg = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 1024,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = msg.content[0].type === 'text' ? msg.content[0].text : ''
  const jsonMatch = text.match(/\[[\s\S]*\]/)
  if (!jsonMatch) throw new Error('Claude returned no JSON array')
  return JSON.parse(jsonMatch[0])
}

export async function analyzeRisk(
  symbol: string,
  profile: UserProfile,
  stockData: Record<string, unknown>
): Promise<RiskAnalysis> {
  const prompt = `You are a risk analyzer for Trading Floor. Score how risky the following stock is FOR THIS SPECIFIC INVESTOR.

STOCK: ${symbol}
STOCK DATA: ${JSON.stringify(stockData)}

INVESTOR PROFILE:
- Risk Tolerance: ${profile.riskLevel}
- Goal: ${profile.investingGoal}
- Time Horizon: ${profile.timeHorizon}
- Experience: ${profile.experience}

Return ONLY a valid JSON object:
{
  "symbol": "${symbol}",
  "score": 0-100,
  "label": "safe" | "caution" | "risky" | "high-risk",
  "profileAlignment": 0-100,
  "factors": [
    { "name": "factor name", "impact": "positive" | "negative" | "neutral", "weight": 0-100 }
  ],
  "verdict": "one sentence verdict"
}

score 0-30 = safe, 31-60 = caution, 61-80 = risky, 81-100 = high-risk
profileAlignment = how well the stock aligns with the investor's profile`

  const msg = await client.messages.create({
    model: 'claude-sonnet-4-6',
    max_tokens: 512,
    messages: [{ role: 'user', content: prompt }],
  })

  const text = msg.content[0].type === 'text' ? msg.content[0].text : ''
  const jsonMatch = text.match(/\{[\s\S]*\}/)
  if (!jsonMatch) throw new Error('Claude returned no JSON object')
  return JSON.parse(jsonMatch[0])
}
