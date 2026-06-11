// Alpaca Markets REST API client (data-only, no trading)
const ALPACA_DATA_URL = 'https://data.alpaca.markets/v2'
const ALPACA_PAPER_URL = 'https://paper-api.alpaca.markets/v2'

function headers() {
  return {
    'APCA-API-KEY-ID': process.env.ALPACA_API_KEY ?? '',
    'APCA-API-SECRET-KEY': process.env.ALPACA_SECRET_KEY ?? '',
    'Content-Type': 'application/json',
  }
}

export async function getLatestQuote(symbol: string) {
  const res = await fetch(
    `${ALPACA_DATA_URL}/stocks/${symbol}/quotes/latest`,
    { headers: headers(), next: { revalidate: 60 } }
  )
  if (!res.ok) throw new Error(`Alpaca quote error: ${res.status}`)
  return res.json()
}

export async function getMultiQuotes(symbols: string[]) {
  const params = new URLSearchParams({ symbols: symbols.join(','), feed: 'iex' })
  const res = await fetch(
    `${ALPACA_DATA_URL}/stocks/quotes/latest?${params}`,
    { headers: headers(), next: { revalidate: 60 } }
  )
  if (!res.ok) throw new Error(`Alpaca multi-quote error: ${res.status}`)
  return res.json()
}

export async function getBars(symbol: string, timeframe = '1Day', limit = 30) {
  const params = new URLSearchParams({
    symbols: symbol,
    timeframe,
    limit: String(limit),
    feed: 'iex',
  })
  const res = await fetch(
    `${ALPACA_DATA_URL}/stocks/bars?${params}`,
    { headers: headers(), next: { revalidate: 300 } }
  )
  if (!res.ok) throw new Error(`Alpaca bars error: ${res.status}`)
  return res.json()
}

export async function getSnapshot(symbol: string) {
  const res = await fetch(
    `${ALPACA_DATA_URL}/stocks/${symbol}/snapshot`,
    { headers: headers(), next: { revalidate: 60 } }
  )
  if (!res.ok) throw new Error(`Alpaca snapshot error: ${res.status}`)
  return res.json()
}

export async function getMultiSnapshots(symbols: string[]) {
  const params = new URLSearchParams({ symbols: symbols.join(','), feed: 'iex' })
  const res = await fetch(
    `${ALPACA_DATA_URL}/stocks/snapshots?${params}`,
    { headers: headers(), next: { revalidate: 60 } }
  )
  if (!res.ok) throw new Error(`Alpaca snapshots error: ${res.status}`)
  return res.json()
}

export async function getAssets(status = 'active', assetClass = 'us_equity') {
  const params = new URLSearchParams({ status, asset_class: assetClass })
  const res = await fetch(
    `${ALPACA_PAPER_URL}/assets?${params}`,
    { headers: headers(), next: { revalidate: 3600 } }
  )
  if (!res.ok) throw new Error(`Alpaca assets error: ${res.status}`)
  return res.json()
}
