export type CurrencyCode =
  | 'INR'
  | 'USD'
  | 'EUR'
  | 'GBP'
  | 'AED'
  | 'CAD'
  | 'AUD'
  | 'SAR'
  | 'JPY'

export interface Denomination {
  value: number
  label: string
  isCoin?: boolean
  color?: string
  enabled?: boolean
}

export interface CurrencyConfig {
  code: CurrencyCode
  name: string
  symbol: string
  flag: string
  numberSystem: 'indian' | 'western'
  denominations: Denomination[]
}

export interface DenominationBreakdownResult {
  denomination: Denomination
  count: number
  subtotal: number
}

export interface SavedSlip {
  id: string
  date: string
  title: string
  currencyCode: CurrencyCode
  symbol: string
  type: 'breakdown' | 'tally'
  totalAmount: number
  totalNotes: number
  items: { value: number; label: string; count: number; subtotal: number }[]
  amountInWords: string
}

