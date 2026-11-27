export const limits = { days: 14, guests: 5000, services: 60 }

export function validQuantity(value, limit) {
  const number = Number(value)
  return Number.isInteger(number) && number >= 1 && number <= limit
}

export function estimateQuote(services, days, guests) {
  return services.reduce((sum, service) => {
    const quantity = service.pricing_unit === 'guest_day' ? guests * days
      : service.pricing_unit === 'day' ? days : 1
    return { min: sum.min + service.price_min * quantity, max: sum.max + service.price_max * quantity }
  }, { min: 0, max: 0 })
}

export function formatRange(estimate, locale) {
  const amount = new Intl.NumberFormat(locale, { style: 'currency', currency: 'INR', maximumFractionDigits: 0 })
  return estimate.min === estimate.max ? amount.format(estimate.min)
    : `${amount.format(estimate.min)} – ${amount.format(estimate.max)}`
}

export function whatsappLink(number, message) {
  const digits = (number || '').replace(/\D/g, '')
  if (!/^[1-9]\d{6,14}$/.test(digits)) return ''
  return `https://wa.me/${digits}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}

export function instagramLink(handle, reference) {
  const clean = (handle || '').trim().replace(/^@/, '')
  if (!/^[\w.]{1,30}$/.test(clean)) return ''
  const referral = reference && /^[\w=-]{1,2083}$/.test(reference) ? `?ref=${encodeURIComponent(reference)}` : ''
  return `https://ig.me/m/${clean}${referral}`
}

export function enquiryMessage(lead, t, locale) {
  const number = new Intl.NumberFormat(locale)
  const estimate = lead.request_type === 'quote'
    ? formatRange({ min: lead.estimate_min, max: lead.estimate_max }, locale) : ''
  return [
    t[lead.request_type === 'quote' ? 'leadQuote' : 'leadCall'],
    `${t.reference}: ${lead.id}`,
    `${t.name}: ${lead.name}`,
    `${t.eventType}: ${t[lead.event_type]}`,
    `${t.eventDays}: ${number.format(lead.event_days)} · ${t.guests}: ${number.format(lead.guest_count)}`,
    estimate && `${t.estimate}: ${estimate}`,
  ].filter(Boolean).join('\n')
}
