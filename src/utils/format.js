// Format angka menjadi mata uang Rupiah (Rp)
export function formatRupiah(number) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(number || 0)
}

// Format angka biasa dengan pemisah ribuan ala Indonesia
export function formatRupiahNumber(number) {
  return new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 }).format(number || 0)
}

// Ikon metode pembayaran (Font Awesome class)
export function getPaymentIcon(payment) {
  switch (payment) {
    case 'QRIS':
      return 'fa-qrcode'
    case 'Transfer Bank':
      return 'fa-building-columns'
    default:
      return 'fa-wallet'
  }
}

// Generate No. Resi unik (contoh: RC-2406-8923)
export function generateResiCode() {
  const date = new Date()
  const yy = String(date.getFullYear()).substring(2)
  const mm = String(date.getMonth() + 1).padStart(2, '0')
  const random = Math.floor(1000 + Math.random() * 9000)
  return `RC-${yy}${mm}-${random}`
}

// Harga standar otomatis per jenis layanan
export const SERVICE_PRICES = {
  'Deep Clean': 50000,
  'Basic Clean': 30000,
  'Suede Treatment': 80000,
  'Reglue': 80000,
  'Unyellowing': 100000,
  'Repaint / Recolor': 150000,
}

export const SERVICE_OPTIONS = [
  { value: 'Deep Clean', label: 'Deep Clean (Rp 50.000)' },
  { value: 'Basic Clean', label: 'Basic Clean (Rp 30.000)' },
  { value: 'Suede Treatment', label: 'Suede Treatment (Rp 80.000)' },
  { value: 'Reglue', label: 'Reglue (Rp 80.000)' },
  { value: 'Unyellowing', label: 'Unyellowing (Rp 100.000)' },
  { value: 'Repaint / Recolor', label: 'Repaint / Recolor (Rp 150.000)' },
  { value: 'Custom Service', label: 'Kustom Lainnya' },
]

export const STATUS_OPTIONS = [
  { value: 'Antrean', label: 'Antrean' },
  { value: 'Sedang Dicuci', label: 'Sedang Dicuci' },
  { value: 'Pengecekan', label: 'Pengecekan' },
  { value: 'Selesai', label: 'Siap Diambil' },
  { value: 'Diambil', label: 'Diambil' },
]
