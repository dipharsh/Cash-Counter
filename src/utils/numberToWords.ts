const ONES = [
  '',
  'One',
  'Two',
  'Three',
  'Four',
  'Five',
  'Six',
  'Seven',
  'Eight',
  'Nine',
  'Ten',
  'Eleven',
  'Twelve',
  'Thirteen',
  'Fourteen',
  'Fifteen',
  'Sixteen',
  'Seventeen',
  'Eighteen',
  'Nineteen',
]

const TENS = [
  '',
  '',
  'Twenty',
  'Thirty',
  'Forty',
  'Fifty',
  'Sixty',
  'Seventy',
  'Eighty',
  'Ninety',
]

function convertLessThanThousand(n: number): string {
  let str = ''
  if (n >= 100) {
    str += ONES[Math.floor(n / 100)] + ' Hundred '
    n %= 100
  }
  if (n > 0) {
    if (n < 20) {
      str += ONES[n] + ' '
    } else {
      str += TENS[Math.floor(n / 10)] + ' '
      if (n % 10 > 0) {
        str += ONES[n % 10] + ' '
      }
    }
  }
  return str.trim()
}

export function numberToWordsIndian(num: number): string {
  if (num === 0) return 'Zero Rupees Only'

  const integerPart = Math.floor(num)
  const decimalPart = Math.round((num - integerPart) * 100)

  let result = ''
  let n = integerPart

  const crore = Math.floor(n / 10000000)
  n %= 10000000
  const lakh = Math.floor(n / 100000)
  n %= 100000
  const thousand = Math.floor(n / 1000)
  n %= 1000
  const remainder = n

  if (crore > 0) {
    result += convertLessThanThousand(crore) + ' Crore '
  }
  if (lakh > 0) {
    result += convertLessThanThousand(lakh) + ' Lakh '
  }
  if (thousand > 0) {
    result += convertLessThanThousand(thousand) + ' Thousand '
  }
  if (remainder > 0) {
    result += convertLessThanThousand(remainder) + ' '
  }

  result = result.trim() + ' Rupees'

  if (decimalPart > 0) {
    result += ' and ' + convertLessThanThousand(decimalPart) + ' Paise'
  }

  return result + ' Only'
}

export function numberToWordsWestern(num: number, currencyName: string = 'Dollars'): string {
  if (num === 0) return `Zero ${currencyName} Only`

  const integerPart = Math.floor(num)
  const decimalPart = Math.round((num - integerPart) * 100)

  let result = ''
  let n = integerPart

  const billions = Math.floor(n / 1000000000)
  n %= 1000000000
  const millions = Math.floor(n / 1000000)
  n %= 1000000
  const thousands = Math.floor(n / 1000)
  n %= 1000
  const remainder = n

  if (billions > 0) {
    result += convertLessThanThousand(billions) + ' Billion '
  }
  if (millions > 0) {
    result += convertLessThanThousand(millions) + ' Million '
  }
  if (thousands > 0) {
    result += convertLessThanThousand(thousands) + ' Thousand '
  }
  if (remainder > 0) {
    result += convertLessThanThousand(remainder) + ' '
  }

  result = result.trim() + ` ${currencyName}`

  if (decimalPart > 0) {
    result += ' and ' + convertLessThanThousand(decimalPart) + ' Cents'
  }

  return result + ' Only'
}

export function formatCurrencyAmount(amount: number, symbol: string, decimals: number = 2): string {
  return `${symbol}${amount.toLocaleString('en-US', {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : decimals,
    maximumFractionDigits: decimals,
  })}`
}

