import type { Denomination, DenominationBreakdownResult } from '../types'

/**
 * Calculates the optimal cash denomination breakdown for a target amount.
 * Handles floating point cents precisely by converting to integer cents.
 */
export function calculateBreakdown(
  amount: number,
  denominations: Denomination[],
  inventoryLimits: Record<number, number> = {},
  disabledValues: Set<number> = new Set()
): {
  items: DenominationBreakdownResult[]
  totalNotes: number
  totalAmountCalculated: number
  remaining: number
} {
  if (amount <= 0 || isNaN(amount)) {
    return {
      items: [],
      totalNotes: 0,
      totalAmountCalculated: 0,
      remaining: 0,
    }
  }

  // Work in integer scale (multiply by 100 to handle cents cleanly)
  let remainingCents = Math.round(amount * 100)
  const items: DenominationBreakdownResult[] = []
  let totalNotes = 0
  let totalAmountCalculatedCents = 0

  // Filter out disabled denominations and sort descending
  const activeDenoms = denominations
    .filter((d) => !disabledValues.has(d.value))
    .slice()
    .sort((a, b) => b.value - a.value)

  for (const denom of activeDenoms) {
    const denomCents = Math.round(denom.value * 100)
    if (denomCents <= 0) continue

    if (remainingCents >= denomCents) {
      let count = Math.floor(remainingCents / denomCents)

      // Check if user set an inventory cap for this denomination
      const limit = inventoryLimits[denom.value]
      if (typeof limit === 'number' && limit >= 0) {
        count = Math.min(count, limit)
      }

      if (count > 0) {
        const subtotalCents = count * denomCents
        remainingCents -= subtotalCents
        totalAmountCalculatedCents += subtotalCents
        totalNotes += count

        items.push({
          denomination: denom,
          count,
          subtotal: subtotalCents / 100,
        })
      }
    }
  }

  return {
    items,
    totalNotes,
    totalAmountCalculated: totalAmountCalculatedCents / 100,
    remaining: Math.round(remainingCents) / 100,
  }
}

/**
 * Formats a clean, readable text slip for copying or WhatsApp sharing
 */
export function formatReceiptText(params: {
  title: string
  symbol: string
  currencyName: string
  totalAmount: number
  totalNotes: number
  items: { label: string; count: number; subtotal: number }[]
  amountInWords: string
  notes?: string
}): string {
  const dateStr = new Date().toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  })

  const lines = [
    `🧾 *${params.title.toUpperCase()}*`,
    `🕒 ${dateStr}`,
    `💰 *Total: ${params.symbol}${params.totalAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}*`,
    `--------------------------------`,
  ]

  params.items.forEach((item) => {
    const sub = `${params.symbol}${item.subtotal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    lines.push(`${item.label.padEnd(8, ' ')} × ${String(item.count).padStart(3, ' ')}  =  ${sub}`)
  })

  lines.push(`--------------------------------`)
  lines.push(`📦 Total Units: ${params.totalNotes} bills/coins`)
  lines.push(`📝 In Words: ${params.amountInWords}`)

  if (params.notes) {
    lines.push(`📌 Note: ${params.notes}`)
  }

  lines.push(`--------------------------------`)
  lines.push(`⚡ Created with QuickCash (Denomination Engine)`)

  return lines.join('\n')
}
