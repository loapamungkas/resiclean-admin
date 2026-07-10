import { useEffect, useState } from 'react'
import { SERVICE_OPTIONS, SERVICE_PRICES, STATUS_OPTIONS, formatRupiahNumber } from '../utils/format.js'

let rowIdCounter = 0
function nextRowId() {
  rowIdCounter += 1
  return `row-${Date.now()}-${rowIdCounter}`
}

function emptyItemRow(brand = '', service = '', price = 0) {
  return { rowId: nextRowId(), brand, service, price }
}

export default function OrderModal({ order, onClose, onSave, saving }) {
  const isEdit = Boolean(order)

  const [customer, setCustomer] = useState('')
  const [phone, setPhone] = useState('')
  const [payment, setPayment] = useState('Tunai')
  const [status, setStatus] = useState('Antrean')
  const [discount, setDiscount] = useState(0)
  const [items, setItems] = useState([emptyItemRow()])

  useEffect(() => {
    if (order) {
      setCustomer(order.customer || '')
      setPhone(order.phone || '')
      setPayment(order.payment || 'Tunai')
      setStatus(order.status || 'Antrean')
      setDiscount(order.discount || 0)
      setItems(
        order.items && order.items.length > 0
          ? order.items.map((it) => emptyItemRow(it.brand, it.service, it.price))
          : [emptyItemRow()]
      )
    } else {
      setCustomer('')
      setPhone('')
      setPayment('Tunai')
      setStatus('Antrean')
      setDiscount(0)
      setItems([emptyItemRow()])
    }
  }, [order])

  const subtotal = items.reduce((sum, it) => sum + (parseInt(it.price) || 0), 0)
  const total = Math.max(0, subtotal - (parseInt(discount) || 0))

  function updateItem(rowId, field, value) {
    setItems((prev) => prev.map((it) => (it.rowId === rowId ? { ...it, [field]: value } : it)))
  }

  function handleServiceChange(rowId, service) {
    const defaultPrice = SERVICE_PRICES[service] || 0
    setItems((prev) => prev.map((it) => (it.rowId === rowId ? { ...it, service, price: defaultPrice } : it)))
  }

  function addItemRow() {
    setItems((prev) => [...prev, emptyItemRow()])
  }

  function removeItemRow(rowId) {
    setItems((prev) => prev.filter((it) => it.rowId !== rowId))
  }

  function handleSubmit(event) {
    event.preventDefault()

    const validItems = items
      .filter((it) => it.brand.trim() && it.service)
      .map((it) => ({ brand: it.brand.trim(), service: it.service, price: parseInt(it.price) || 0 }))

    if (validItems.length === 0) {
      alert('Minimal harus menambahkan 1 item sepatu dengan brand & harga!')
      return
    }

    onSave({
      id: order?.id,
      code: order?.code,
      customer: customer.trim(),
      phone: phone.trim(),
      payment,
      status,
      discount: parseInt(discount) || 0,
      subtotal,
      total,
      items: validItems,
    })
  }

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-4xl shadow-2xl border border-slate-100 my-8 max-h-[90vh] flex flex-col">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-brand-blue text-brand-yellow flex items-center justify-center text-lg">
              <i className={`fa-solid ${isEdit ? 'fa-pen-to-square' : 'fa-plus-circle'}`}></i>
            </div>
            <div>
              <h3 className="font-space font-bold text-xl text-brand-dark">
                {isEdit ? 'Edit Detail Pesanan' : 'Tambah Pesanan Baru'}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Isi data pelanggan beserta detail item sepatu yang akan dicuci
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="cursor-pointer text-slate-400 hover:text-slate-600 transition p-1.5 hover:bg-slate-100 rounded-lg"
          >
            <i className="fa-solid fa-xmark text-lg"></i>
          </button>
        </div>

        {/* Modal Form Body (Scrollable) */}
        <form onSubmit={handleSubmit} className="grow overflow-y-auto p-6 space-y-6">
          {/* Section 1: Data Pelanggan */}
          <div>
            <h4 className="text-xs font-bold text-brand-blue uppercase tracking-wider mb-3 pb-1 border-b border-slate-100">
              <i className="fa-solid fa-user-tag mr-1.5"></i> Informasi Pelanggan & Pembayaran
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="col-span-1 md:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  Nama Pelanggan <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={customer}
                  onChange={(e) => setCustomer(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:bg-white transition"
                  placeholder="Andi Pratama"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">
                  Nomor Handphone <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:bg-white transition"
                  placeholder="081234567890"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1.5">Metode Pembayaran</label>
                <select
                  value={payment}
                  onChange={(e) => setPayment(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue focus:bg-white transition"
                >
                  <option value="Tunai">Tunai / Cash</option>
                  <option value="Transfer Bank">Transfer Bank</option>
                  <option value="QRIS">QRIS / E-Wallet</option>
                </select>
              </div>

              <div className="col-span-1 md:col-span-2 lg:col-span-4">
                <label className="block text-xs font-semibold text-slate-500 mb-2">Status Pesanan</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                  {STATUS_OPTIONS.map((opt) => (
                    <label
                      key={opt.value}
                      className="status-badge flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm text-slate-800 cursor-pointer hover:bg-slate-100 transition focus-within:ring-2 focus-within:ring-brand-blue"
                    >
                      <input
                        type="radio"
                        name="status_radio"
                        value={opt.value}
                        checked={status === opt.value}
                        onChange={(e) => setStatus(e.target.value)}
                        className="w-4 h-4 text-brand-blue border-slate-300 focus:ring-brand-blue"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Sepatu Items (Dinamis) */}
          <div>
            <div className="flex items-center justify-between mb-3 pb-1 border-b border-slate-100">
              <h4 className="text-xs font-bold text-brand-blue uppercase tracking-wider">
                <i className="fa-solid fa-shoe-prints mr-1.5"></i> Detail Item Sepatu
              </h4>
              <button
                type="button"
                onClick={addItemRow}
                className="cursor-pointer text-xs font-bold bg-blue-50 text-brand-blue border border-blue-200 hover:bg-brand-blue hover:text-white px-3 py-1 rounded-lg transition flex items-center gap-1.5"
              >
                <i className="fa-solid fa-plus"></i> Tambah Item Sepatu
              </button>
            </div>

            <div className="space-y-3">
              {items.map((it) => (
                <div
                  key={it.rowId}
                  className="item-row bg-slate-50 border border-slate-200 rounded-xl p-4 flex flex-col md:flex-row items-stretch md:items-center gap-3 relative transition hover:border-slate-300"
                >
                  <div className="flex-1">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Merk Sepatu
                    </label>
                    <input
                      type="text"
                      required
                      value={it.brand}
                      onChange={(e) => updateItem(it.rowId, 'brand', e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue transition"
                      placeholder="Contoh: Nike Air Jordan"
                    />
                  </div>

                  <div className="w-full md:w-56 shrink-0">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Jenis Layanan
                    </label>
                    <select
                      value={it.service}
                      onChange={(e) => handleServiceChange(it.rowId, e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-lg py-1.5 px-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue transition"
                    >
                      <option value="" disabled>
                        -- Pilih Layanan --
                      </option>
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="w-full md:w-40 shrink-0">
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                      Harga (Rupiah)
                    </label>
                    <div className="relative">
                      <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400 text-xs font-semibold">
                        Rp
                      </span>
                      <input
                        type="number"
                        required
                        min="0"
                        value={it.price}
                        onChange={(e) => updateItem(it.rowId, 'price', e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded-lg py-1.5 pl-8 pr-3 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-blue transition font-semibold"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div className="flex items-end justify-end md:self-end pt-1 md:pt-0">
                    <button
                      type="button"
                      onClick={() => removeItemRow(it.rowId)}
                      className="cursor-pointer bg-red-50 hover:bg-red-500 hover:text-white text-red-500 p-2 rounded-lg transition border border-red-100"
                      title="Hapus Item"
                    >
                      <i className="fa-solid fa-trash-can text-sm"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Price Calculation Panel */}
            <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-100 flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="w-full md:w-48">
                <label className="block text-xs font-semibold text-slate-500 mb-1">Diskon (Rupiah)</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-xs text-slate-400 font-semibold">
                    Rp
                  </span>
                  <input
                    type="number"
                    min="0"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-lg py-2 pl-8 pr-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-blue transition font-semibold"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-right md:self-center">
                <div>
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Subtotal</p>
                  <p className="text-sm font-semibold text-slate-600">Rp {formatRupiahNumber(subtotal)}</p>
                </div>
                <div className="text-xl font-bold text-brand-blue">
                  <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider text-right">Total Akhir</p>
                  <p className="text-xl font-space font-extrabold text-brand-blue">Rp {formatRupiahNumber(total)}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Buttons Form */}
          <div className="pt-4 border-t border-slate-100 shrink-0 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="cursor-pointer bg-slate-100 hover:bg-slate-200 text-slate-600 font-semibold px-5 py-2.5 rounded-xl transition"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="cursor-pointer bg-brand-yellow hover:bg-yellow-400 text-brand-blue font-extrabold px-6 py-2.5 rounded-xl shadow-lg shadow-brand-yellow/10 flex items-center gap-2 disabled:opacity-70"
            >
              <i className="fa-solid fa-floppy-disk text-md"></i>
              <span>{saving ? 'Sedang Menyimpan...' : isEdit ? 'Simpan Perubahan' : 'Buat Pesanan'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
