
export default function FinanceTab({ orders }) {
  return (
    <div className="flex flex-col grow">
      {/* Header Info Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="font-space font-bold text-3xl text-brand-dark tracking-tight">Laporan Keuangan</h2>
          <p className="text-slate-500 text-sm mt-0.5">
            Analisis Pendapatan, Transaksi, & Ringkasan Laporan Cuci Sepatu Resiclean
          </p>
        </div>
      </div>
    </div>
  )
}
