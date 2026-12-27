export function liquidText(value: any, locale = 'zh-CN'): string {
  if (typeof value === 'string') return value
  if (!value || typeof value !== 'object') return ''
  return String(value[locale] || value['zh-CN'] || value['en-US'] || Object.values(value)[0] || '')
}
export function liquidMoney(value: any, currency = 'CNY', locale = 'zh-CN'): string {
  const amount = Number(value || 0)
  try { return new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount) }
  catch { return currency + ' ' + amount.toFixed(2) }
}
export function liquidImage(value: any): string {
  if (!value) return ''
  if (typeof value === 'string') return value
  if (Array.isArray(value)) return liquidImage(value[0])
  return String(value.url || value.path || value.src || '')
}
export function liquidData(response: any): any[] {
  return Array.isArray(response?.data?.data) ? response.data.data : Array.isArray(response?.data) ? response.data : []
}
