import type {
  WifiData,
  EmailData,
  VCardData,
  SmsData,
  CalendarData,
  QRContentType,
} from '../types'

function escapeWifi(str: string): string {
  return str.replace(/[\\;,":]/g, (c) => `\\${c}`)
}

export function buildWifiString(data: WifiData): string {
  const hidden = data.hidden ? 'H:true' : 'H:false'
  return `WIFI:S:${escapeWifi(data.ssid)};T:${data.security};P:${escapeWifi(data.password)};${hidden};;`
}

export function buildEmailString(data: EmailData): string {
  const params: string[] = []
  if (data.subject) params.push(`subject=${encodeURIComponent(data.subject)}`)
  if (data.body) params.push(`body=${encodeURIComponent(data.body)}`)
  return `mailto:${data.recipient}${params.length ? '?' + params.join('&') : ''}`
}

export function buildVCardString(data: VCardData): string {
  const lines = ['BEGIN:VCARD', 'VERSION:3.0']

  const full = [data.firstName, data.lastName].filter(Boolean).join(' ')
  if (full) lines.push(`FN:${full}`)
  if (data.firstName || data.lastName) {
    lines.push(`N:${data.lastName};${data.firstName};;;`)
  }
  if (data.org) lines.push(`ORG:${data.org}`)
  if (data.role) lines.push(`TITLE:${data.role}`)
  if (data.cell) lines.push(`TEL;TYPE=CELL:${data.cell}`)
  if (data.phone) lines.push(`TEL;TYPE=WORK:${data.phone}`)
  if (data.fax) lines.push(`TEL;TYPE=FAX:${data.fax}`)
  if (data.email) lines.push(`EMAIL:${data.email}`)

  const addrParts = ['', '', data.street, data.city, data.state, data.zip, data.country]
  if (addrParts.some(Boolean)) {
    lines.push(`ADR;TYPE=WORK:${addrParts.join(';')}`)
  }

  if (data.website) lines.push(`URL:${data.website}`)
  lines.push('END:VCARD')
  return lines.join('\n')
}

export function buildSmsString(data: SmsData): string {
  if (data.message) return `smsto:${data.phone}:${data.message}`
  return `smsto:${data.phone}`
}

export function buildCalendarString(data: CalendarData): string {
  const pad = (n: number) => String(n).padStart(2, '0')

  function formatDt(date: string, time: string, allDay: boolean): string {
    if (!date) return ''
    const d = date.replace(/-/g, '')
    if (allDay) return d
    const [h, m] = (time || '00:00').split(':').map(Number)
    return `${d}T${pad(h)}${pad(m)}00`
  }

  const dtStart = formatDt(data.startDate, data.startTime, data.allDay)
  const dtEnd = formatDt(data.endDate, data.endTime, data.allDay)

  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'BEGIN:VEVENT']

  if (data.eventName) lines.push(`SUMMARY:${data.eventName}`)
  if (dtStart) {
    lines.push(
      data.allDay ? `DTSTART;VALUE=DATE:${dtStart}` : `DTSTART:${dtStart}`,
    )
  }
  if (dtEnd) {
    lines.push(
      data.allDay ? `DTEND;VALUE=DATE:${dtEnd}` : `DTEND:${dtEnd}`,
    )
  }
  if (data.location) lines.push(`LOCATION:${data.location}`)
  if (data.description) lines.push(`DESCRIPTION:${data.description}`)

  lines.push('END:VEVENT', 'END:VCALENDAR')
  return lines.join('\r\n')
}

export function buildQRText(
  contentType: QRContentType,
  url: string,
  wifi: WifiData,
  email: EmailData,
  vcard: VCardData,
  sms: SmsData,
  calendar: CalendarData,
): string {
  switch (contentType) {
    case 'url':      return url
    case 'wifi':     return buildWifiString(wifi)
    case 'email':    return buildEmailString(email)
    case 'vcard':    return buildVCardString(vcard)
    case 'sms':      return buildSmsString(sms)
    case 'calendar': return buildCalendarString(calendar)
  }
}
