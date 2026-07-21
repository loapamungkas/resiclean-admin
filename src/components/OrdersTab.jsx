import { useState, useRef, useEffect } from 'react'
import StatusBadge from './StatusBadge.jsx'
import { formatRupiah, getPaymentIcon } from '../utils/format.js'

// 1. IMPORT DataTable Core secara langsung untuk menggantikan fungsi jQuery ($)
import DataTableCore from 'datatables.net'
import DataTable from 'datatables.net-react'
import DT from 'datatables.net-dt'

DataTable.use(DT)

DataTableCore.ext.pager.numbers_length = 3;

export default function OrdersTab({ orders, onAddOrder, onEditOrder, onDeleteOrder }) {
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('Semua')
  const tableRef = useRef(null)

  useEffect(() => {
    const dt = tableRef.current?.dt();
    if (!dt) return;

    DataTableCore.ext.search.pop();

    if (statusFilter !== 'Semua') {
      DataTableCore.ext.search.push((settings, data, dataIndex) => {
        const rowStatus = data[2] || ''; // Indeks 2 adalah kolom Status
        return rowStatus.includes(statusFilter);
      });
    }

    dt.draw();
  }, [statusFilter, orders]);

  // Efek pencarian teks kustom tetap sama
  useEffect(() => {
    const dt = tableRef.current?.dt();
    if (dt) {
      dt.search(search).draw();
    }
  }, [search]);

  return (
    <div className="flex flex-col grow">
      {/* Header Info Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h2 className="font-space font-bold text-3xl text-brand-dark tracking-tight">Kelola Pesanan</h2>
          <p className="text-slate-500 text-sm mt-0.5">
            Sistem Pencatatan, Transaksi, & Update Status Cuci Sepatu Resiclean
          </p>
        </div>
      </div>

      {/* Statistics Grid */}
      <StatsGrid orders={orders} />

      {/* Controls Row & Filter */}
      <div className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm mb-6 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
        <div className="flex flex-col sm:flex-row items-center gap-3 grow">
          <div className="relative w-full sm:w-80">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-slate-400">
              <i className="fa-solid fa-magnifying-glass text-sm"></i>
            </span>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:bg-white transition"
              placeholder="Cari data pesanan..."
            />
          </div>

          <div className="relative w-full sm:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:bg-white transition"
            >
              <option value="Semua">Semua Status</option>
              <option value="Antrean">Antrean</option>
              <option value="Sedang Dicuci">Sedang Dicuci</option>
              <option value="Pengecekan">Pengecekan</option>
              <option value="Selesai">Siap</option>
              <option value="Diambil">Diambil</option>
            </select>
          </div>
        </div>

        <button
          onClick={onAddOrder}
          className="cursor-pointer bg-brand-yellow hover:bg-yellow-400 text-brand-blue font-bold px-5 py-2.5 rounded-xl shadow-lg shadow-brand-yellow/10 hover:shadow-brand-yellow/25 flex items-center justify-center gap-2.5 transform active:scale-95 transition"
        >
          <i className="fa-solid fa-plus-circle text-lg"></i>
          <span>Tambah Pesanan</span>
        </button>
      </div>

      {/* Main Data Table Panel */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden grow flex flex-col justify-between p-4">
        <div className="overflow-x-auto w-full min-w-full">

          {/* Bungkus tabel dengan komponen DataTable */}
          <DataTable
            ref={tableRef}
            options={{
              pageLength: 10,
pagingType: 'full_numbers',
              dom: 't<"flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 mt-4 gap-5"ip>',
              order: [[0, 'desc']],
              searching: true,
autoWidth: false,
              language: {
                zeroRecords: "Tidak Ada Pesanan Ditemukan",
                info: "Menampilkan _START_-_END_ dari _TOTAL_ pesanan",
                infoEmpty: "Menampilkan 0 pesanan",
                paginate: {
first: '<i class="fa-solid fa-angles-left"></i>',
                  next: '<i class="fa-solid fa-chevron-right"></i>',
                  previous: '<i class="fa-solid fa-chevron-left"></i>',
last: '<i class="fa-solid fa-angles-right"></i>'
                }
              }
            }}
            className="w-full text-left border-collapse min-w-250"
          >
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                <th className="w-8 md:w-16 py-4 px-4">Tanggal</th>
                <th className="w-36 md:w-32 py-4 px-4">No. Resi</th>
                <th className="w-38 md:w-32 py-4 px-4">Status</th>
                <th className="w-36 md:w-32 py-4 px-4">Pelanggan</th>
                <th className="w-50 md:w-60 py-4 px-4">Layanan Sepatu</th>
                <th className="w-12 md:w-8 py-4 px-4">Metode Bayar</th>
                <th className="w-16 md:w-8 py-4 px-4 text-right">Total Biaya</th>
                <th className="w-12 md:w-8 py-4 px-4 text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-slate-50/80 transition duration-150">
                  <td className="py-2 px-4 font-bold text-slate-900 text-xs" data-order={order.created_at}>
                    {new Date(order.created_at).toLocaleDateString('id-ID')}
                  </td>
                  <td className="py-2 px-4 font-mono font-bold text-slate-900">
                    <span className="bg-blue-50 text-brand-blue px-2 py-1 rounded-lg border border-blue-100 text-xs">
                      {order.code}
                    </span>
                  </td>
                  <td className="py-2 px-4">
                    {/* Taruh teks raw di samping komponen agar filter teks buatan DataTables bekerja */}
                    <span className="hidden">{order.status}</span>
                    <StatusBadge status={order.status} />
                  </td>
                  <td className="py-2 px-4">
                    <p className="text-xs font-bold text-slate-900">{order.customer}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      <i className="fa-solid fa-phone text-[10px]"></i> {order.phone}
                    </p>
                  </td>
                  <td className="py-2 px-4">
                    <div className="flex flex-wrap items-center mt-1">
                      {order.items && order.items.length > 0 ? (
                        order.items.map((it, idx) => (
                          <span
                            key={idx}
                            className="inline-block bg-slate-100 text-slate-700 text-[11px] px-2 py-0.5 rounded mr-1 mb-1 border border-slate-200"
                          >
                            <span className="font-bold">{it.brand}</span> ({it.service})
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400 font-medium italic">Tidak ada item sepatu</span>
                      )}
                    </div>
                  </td>
                  <td className="py-2 px-4">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                      <i className={`fa-solid ${getPaymentIcon(order.payment)} text-slate-400`}></i>
                      <span>{order.payment}</span>
                    </span>
                  </td>
                  <td className="py-2 px-4 text-right font-space font-bold text-slate-900">
                    {formatRupiah(order.total)}
                  </td>
                  <td className="py-2 px-4 text-center">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => onEditOrder(order)}
                        title="Edit Pesanan"
                        className="cursor-pointer bg-blue-50 text-brand-blue hover:bg-brand-blue hover:text-white p-2 rounded-lg transition border border-blue-100"
                      >
                        <i className="fa-solid fa-pen-to-square text-xs"></i>
                      </button>
                      <button
                        onClick={() => onDeleteOrder(order.id, order.code)}
                        title="Hapus Pesanan"
                        className="cursor-pointer bg-red-50 text-red-600 hover:bg-red-500 hover:text-white p-2 rounded-lg transition border border-red-100"
                      >
                        <i className="fa-solid fa-trash text-xs"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </DataTable>

        </div>
      </div>
    </div>
  )
}

// Komponen StatsGrid tetap di bawahnya seperti kode asli Anda...
function StatsGrid({ orders }) {
  const antrean = orders.filter((o) => o.status === 'Antrean').length
  const activeWashing = orders.filter((o) => o.status === 'Sedang Dicuci').length
  const pengecekan = orders.filter((o) => o.status === 'Pengecekan').length
  const notTaken = orders.filter((o) => o.status === 'Selesai').length
  const done = orders.filter((o) => o.status === 'Diambil').length

  const cards = [
    { label: 'Antrean', value: antrean, icon: 'fa-arrow-right-to-bracket', color: 'text-brand-blue', bg: 'bg-blue-50' },
    { label: 'Sedang Dicuci', value: activeWashing, icon: 'fa-soap', color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Pengecekan', value: pengecekan, icon: 'fa-check-double', color: 'text-brand-blue', bg: 'bg-blue-50' },
    { label: 'Belum diambil', value: notTaken, icon: 'fa-hourglass-half', color: 'text-brand-blue', bg: 'bg-blue-50' },
    { label: 'Order Selesai', value: done, icon: 'fa-circle-check', color: 'text-emerald-600', bg: 'bg-emerald-50' },
  ]

  return (
    <section className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3 mb-8">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm flex items-center justify-between hover:border-brand-blue/20 transition-all"
        >
          <div>
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">{card.label}</p>
            <h3 className={`font-space font-bold text-3xl mt-1 ${card.color === 'text-brand-blue' ? 'text-brand-dark' : card.color}`}>
              {card.value}
            </h3>
          </div>
          <div className={`w-12 h-12 rounded-xl ${card.bg} ${card.color} flex items-center justify-center text-xl shadow-inner`}>
            <i className={`fa-solid ${card.icon}`}></i>
          </div>
        </div>
      ))}
    </section>
  )
}