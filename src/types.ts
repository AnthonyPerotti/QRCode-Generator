export type QRContentType = 'url' | 'wifi' | 'email' | 'vcard' | 'sms' | 'calendar'
export type ErrorLevel = 'L' | 'M' | 'Q' | 'H'
export type DotStyle = 'square' | 'rounded' | 'dots'
export type Language = 'en' | 'pt'
export type ViewMode = '2d' | '3d'

export interface WifiData {
  ssid: string
  password: string
  security: 'WPA' | 'WEP' | 'nopass'
  hidden: boolean
}

export interface EmailData {
  recipient: string
  subject: string
  body: string
}

export interface VCardData {
  firstName: string
  lastName: string
  org: string
  role: string
  cell: string
  phone: string
  fax: string
  email: string
  street: string
  city: string
  zip: string
  state: string
  country: string
  website: string
}

export interface SmsData {
  phone: string
  message: string
}

export interface CalendarData {
  eventName: string
  startDate: string
  startTime: string
  endDate: string
  endTime: string
  allDay: boolean
  location: string
  description: string
}

export interface QRSettings {
  fgColor: string
  bgColor: string
  transparentBg: boolean
  logo: string | null
  logoSize: number
  errorLevel: ErrorLevel
  dotStyle: DotStyle
  pngResolution: number
}

export interface HistoryItem {
  id: string
  contentType: QRContentType
  rawText: string
  settings: QRSettings
  thumbnail: string
  savedAt: string
}

export interface StlSettings {
  width: number
  height: number
  depth: number
  corner: number
  border: boolean
  borderWidth: number
  borderDepth: number
  qrDepth: number
  
  // New features
  invert: boolean
  qrCity: boolean
  
  keychain: boolean
  keychainPlacement: 'top' | 'bottom' | 'left' | 'right' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right'
  keychainHole: number
  keychainThickness: number
  keychainOffset: number
  keychainMirror: boolean

  nfc: boolean
  nfcShape: 'rectangle' | 'round'
  nfcSize: number
  nfcDepth: number
  
  magnets: boolean
  magnetShape: 'rectangle' | 'round'
  magnetSize: number
  magnetDepth: number
  magnetOffset: number

  text: boolean
  textPlacement: 'top' | 'bottom' | 'left' | 'right'
  textAlign: 'start' | 'center' | 'end'
  textContent: string
  textSize: number
  textMargin: number
  textDepth: number

  baseColor: string
  qrColor: string
  borderColor: string
  textColor: string
}
