import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient.js'
import Sidebar from '../components/Sidebar.jsx'
import OrdersTab from '../components/OrdersTab.jsx'
import FinanceTab from '../components/FinanceTab.jsx'
import OrderModal from '../components/OrderModal.jsx'
import { generateResiCode } from '../utils/format.js'

export default function Admin() {
  const navigate = useNavigate()

  const [userEmail, setUserEmail] = useState('')
  const [currentUser, setCurrentUser] = useState(null)
  const [activeTab, setActiveTab] = useState('orders')

  const [orders, setOrders] = useState([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [alert, setAlert] = useState(null) // { type, title, desc }

  const [modalOpen, setModalOpen] = useState(false)
  const [editingOrder, setEditingOrder] = useState(null)
  const [saving, setSaving] = useState(false)

  const fetchOrders = useCallback(async () => {
    setLoadingOrders(true)
    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, items(*)')
        .order('created_at', { ascending: false })

      if (error) throw error
      setOrders(data || [])
    } catch (err) {
      console.error('Error fetching orders:', err)
      showAlert(
        'error',
        'Gagal Memuat Data',
        err.message || 'Tabel database mungkin belum terbuat.'
      )
    } finally {
      setLoadingOrders(false)
    }
  }, [])

  useEffect(() => {
    async function init() {
      const { data } = await supabase.auth.getSession()
      const user = data.session?.user
      if (user) {
        setCurrentUser(user)
        setUserEmail(user.email)
      }
      await fetchOrders()
    }
    init()
  }, [fetchOrders])

  function showAlert(type, title, desc) {
    setAlert({ type, title, desc })
    setTimeout(() => setAlert(null), 8000)
  }

  function openAddModal() {
    setEditingOrder(null)
    setModalOpen(true)
  }

  function openEditModal(order) {
    setEditingOrder(order)
    setModalOpen(true)
  }

  function closeModal() {
    setModalOpen(false)
    setEditingOrder(null)
  }

  async function handleSaveOrder(formData) {
    setSaving(true)
    try {
      if (formData.id) {
        // ==== MODE EDIT / UPDATE ====
        const { error: orderUpdateErr } = await supabase
          .from('orders')
          .update({
            customer: formData.customer,
            phone: formData.phone,
            payment: formData.payment,
            status: formData.status,
            subtotal: formData.subtotal,
            discount: formData.discount,
            total: formData.total,
          })
          .eq('id', formData.id)

        if (orderUpdateErr) throw orderUpdateErr

        const { error: itemDeleteErr } = await supabase.from('items').delete().eq('order_id', formData.id)
        if (itemDeleteErr) throw itemDeleteErr

        const itemsToInsert = formData.items.map((item) => ({
          order_id: formData.id,
          brand: item.brand,
          service: item.service,
          price: item.price,
        }))

        const { error: itemsInsertErr } = await supabase.from('items').insert(itemsToInsert)
        if (itemsInsertErr) throw itemsInsertErr

        showAlert('success', 'Pesanan Diperbarui', `Pesanan dengan resi ${formData.code} berhasil diperbarui.`)
      } else {
        // ==== MODE TAMBAH BARU ====
        const newResi = generateResiCode()

        const { data: orderData, error: orderInsertErr } = await supabase
          .from('orders')
          .insert({
            code: newResi,
            customer: formData.customer,
            phone: formData.phone,
            payment: formData.payment,
            status: formData.status,
            subtotal: formData.subtotal,
            discount: formData.discount,
            total: formData.total,
            user_id: currentUser?.id,
          })
          .select()

        if (orderInsertErr) throw orderInsertErr
        if (!orderData || orderData.length === 0) throw new Error('Gagal mengambil data order baru.')

        const newOrderId = orderData[0].id
        const itemsToInsert = formData.items.map((item) => ({
          order_id: newOrderId,
          brand: item.brand,
          service: item.service,
          price: item.price,
        }))

        const { error: itemsInsertErr } = await supabase.from('items').insert(itemsToInsert)
        if (itemsInsertErr) throw itemsInsertErr

        showAlert('success', 'Pesanan Berhasil Dibuat', `Pesanan baru dengan resi ${newResi} telah tercatat.`)
      }

      closeModal()
      await fetchOrders()
    } catch (err) {
      console.error('Kesalahan menyimpan order:', err)
      showAlert('error', 'Gagal Menyimpan Pesanan', err.message || 'Terdapat kendala koneksi atau struktur tabel.')
    } finally {
      setSaving(false)
    }
  }

  async function handleDeleteOrder(orderId, resiCode) {
    if (!confirm(`Apakah Anda yakin ingin menghapus pesanan dengan No. Resi ${resiCode}? Tindakan ini permanen.`)) {
      return
    }

    try {
      const { error: deleteItemsErr } = await supabase.from('items').delete().eq('order_id', orderId)
      if (deleteItemsErr) throw deleteItemsErr

      const { error: deleteOrderErr } = await supabase.from('orders').delete().eq('id', orderId)
      if (deleteOrderErr) throw deleteOrderErr

      showAlert('success', 'Pesanan Dihapus', `Pesanan dengan resi ${resiCode} telah dihapus dari database.`)
      await fetchOrders()
    } catch (err) {
      console.error('Gagal menghapus order:', err)
      showAlert('error', 'Gagal Menghapus', err.message || 'Gagal menghubungi server database.')
    }
  }

  async function handleLogout() {
    if (!confirm('Apakah Anda yakin ingin keluar dari sistem?')) return
    try {
      await supabase.auth.signOut()
    } catch (e) {
      console.error('Kesalahan logout:', e)
    }
    navigate('/login', { replace: true })
  }

  return (
    <div className="bg-brand-slate min-h-screen text-slate-800 flex flex-col md:flex-row">
      <Sidebar activeTab={activeTab} onSwitchTab={setActiveTab} userEmail={userEmail} onLogout={handleLogout} />

      <main className="grow min-h-screen flex flex-col p-4 sm:p-6 lg:p-8 overflow-x-hidden">
        {alert && (
          <div
            className={`mb-6 p-4 rounded-xl shadow-sm border text-sm flex items-start gap-3 transition-all ${
              alert.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            <i
              className={`fa-solid mt-0.5 text-lg ${
                alert.type === 'success' ? 'fa-circle-check text-emerald-500' : 'fa-circle-exclamation text-red-500'
              }`}
            ></i>
            <div className="flex-1">
              <p className="font-bold">{alert.title}</p>
              <p className="text-xs opacity-90 mt-0.5">{alert.desc}</p>
            </div>
            <button onClick={() => setAlert(null)} className="opacity-50 hover:opacity-100 transition">
              <i className="fa-solid fa-xmark"></i>
            </button>
          </div>
        )}

        {loadingOrders ? (
          <div className="grow flex flex-col items-center justify-center text-slate-400">
            <i className="fa-solid fa-spinner animate-spin text-3xl text-brand-blue mb-3"></i>
            <p className="font-medium">Memuat data pesanan...</p>
          </div>
        ) : activeTab === 'orders' ? (
          <OrdersTab
            orders={orders}
            onAddOrder={openAddModal}
            onEditOrder={openEditModal}
            onDeleteOrder={handleDeleteOrder}
          />
        ) : (
          <FinanceTab orders={orders} />
        )}
      </main>

      {modalOpen && (
        <OrderModal order={editingOrder} onClose={closeModal} onSave={handleSaveOrder} saving={saving} />
      )}
    </div>
  )
}
