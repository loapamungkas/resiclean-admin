import { useState } from 'react'

export default function Sidebar({ activeTab, onSwitchTab, userEmail, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false)

  function handleSwitch(tab) {
    onSwitchTab(tab)
    setMobileOpen(false)
  }

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="md:hidden bg-brand-blue text-white p-4 flex items-center justify-between shadow-md z-30">
        <div className="flex items-center gap-2">
          <div className="font-space font-bold text-md bg-brand-yellow text-brand-blue rounded-lg h-8 w-8 flex justify-center items-center">
            R
          </div>
          <span className="font-space font-bold text-lg">
            Resi<span className="text-brand-yellow">clean</span>
          </span>
        </div>
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="cursor-pointer text-white hover:text-brand-yellow text-xl p-1 focus:outline-none"
        >
          <i className={`fa-solid ${mobileOpen ? 'fa-xmark' : 'fa-bars'}`}></i>
        </button>
      </header>

      {/* Sidebar */}
      <aside
        className={`${
          mobileOpen ? 'flex absolute inset-y-0 left-0' : 'hidden'
        } md:flex flex-col w-full md:w-64 bg-brand-blue text-white shrink-0 min-h-screen shadow-xl z-20 transition-all duration-300 relative`}
      >
        {/* Brand Header (desktop only) */}
        <div className="p-6 border-b border-white/10 items-center gap-3 hidden md:flex">
          <div className="font-space font-bold text-lg bg-brand-yellow text-brand-blue w-10 h-10 rounded-xl shadow-lg flex items-center justify-center">
            R
          </div>
          <div>
            <h1 className="font-space font-bold text-xl leading-none">
              Resi<span className="text-brand-yellow">clean</span>
            </h1>
            <p className="text-[10px] text-white/50 tracking-wider uppercase font-semibold mt-1">Cuci Sepatu Premium</p>
          </div>
        </div>

        {/* Active User Profile Box */}
        <div className="p-4 mx-4 my-4 bg-white/5 border border-white/10 rounded-xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-brand-yellow text-brand-blue font-bold flex items-center justify-center text-lg font-space shadow-md">
            <i className="fa-solid fa-user"></i>
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold truncate text-white/90">{userEmail || 'Memuat email...'}</p>
            <button
              onClick={onLogout}
              className="cursor-pointer w-full bg-red-500/10 hover:bg-red-500 hover:text-white border border-red-500/20 text-red-200 text-xs font-bold py-1 px-2 rounded-xl transition flex items-center justify-center gap-2.5 mt-2"
            >
              <i className="fa-solid fa-power-off text-md"></i>
              <span>Keluar Sistem</span>
            </button>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="grow px-4 space-y-2">
          <button
            onClick={() => handleSwitch('orders')}
            className={`cursor-pointer w-full flex items-center gap-3 px-4 py-3 rounded-xl transition text-left ${
              activeTab === 'orders'
                ? 'bg-white/10 text-brand-yellow font-semibold'
                : 'text-white/80 hover:bg-white/5 hover:text-white'
            }`}
          >
            <i className="fa-solid fa-chart-line text-lg w-5"></i>
            <span>Kelola Pesanan</span>
          </button>

          {/* <button
            onClick={() => handleSwitch('finance')}
            className={`cursor-pointer w-full flex items-center gap-3 px-4 py-3 rounded-xl transition text-left ${
              activeTab === 'finance'
                ? 'bg-white/10 text-brand-yellow font-semibold'
                : 'text-white/80 hover:bg-white/5 hover:text-white'
            }`}
          >
            <i className="fa-solid fa-wallet text-lg w-5"></i>
            <span>Laporan Keuangan</span>
          </button> */}
        </nav>
      </aside>
    </>
  )
}
