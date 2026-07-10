// Badge visual untuk status pesanan
export default function StatusBadge({ status }) {
  const map = {
    Antrean: {
      wrap: 'bg-blue-50 text-blue-700 border-blue-100',
      dot: 'bg-blue-500 animate-pulse',
      label: 'Antrean',
    },
    'Sedang Dicuci': {
      wrap: 'bg-amber-50 text-amber-700 border-amber-100',
      dot: 'bg-amber-500 animate-ping',
      label: 'Sedang Dicuci',
    },
    Pengecekan: {
      wrap: 'bg-blue-50 text-blue-700 border-blue-100',
      dot: 'bg-blue-500',
      label: 'Pengecekan',
    },
    Selesai: {
      wrap: 'bg-emerald-50 text-emerald-700 border-emerald-100',
      dot: 'bg-emerald-500',
      label: 'Siap Diambil',
    },
    Diambil: {
      wrap: 'bg-slate-100 text-slate-600 border-slate-200',
      dot: 'bg-slate-400',
      label: 'Diambil',
    },
  }

  const cfg = map[status] || {
    wrap: 'bg-slate-50 text-slate-500 border-slate-100',
    dot: 'bg-slate-300',
    label: status,
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${cfg.wrap}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot}`}></span>
      {cfg.label}
    </span>
  )
}
