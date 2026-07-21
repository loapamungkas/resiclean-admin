import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient.js'

export default function Login() {
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  // Jika sudah ada sesi aktif, langsung alihkan ke dashboard admin
  useEffect(() => {
    let isMounted = true
    async function checkSession() {
      const { data } = await supabase.auth.getSession()
      if (isMounted && data.session) {
        navigate('/', { replace: true })
      }
    }
    checkSession()
    return () => {
      isMounted = false
    }
  }, [navigate])

  async function handleLogin(event) {
    event.preventDefault()
    setErrorMsg('')
    setLoading(true)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })

      if (error) throw error

      navigate('/', { replace: true })
    } catch (error) {
      console.error('Login Error:', error)
      setErrorMsg(error.message || 'Email atau kata sandi tidak valid.')
      setLoading(false)
    }
  }

  return (
    <div className="bg-brand-blue min-h-screen flex flex-col justify-between text-white relative">
      {/* Decorative ambient shapes */}
      <div className="absolute top-0 left-0 w-80 h-80 bg-yellow-500/50 rounded-full filter blur-3xl opacity-20 animate-pulse pointer-events-none" style={{ animationDelay: '15s' }}></div>
      <div className="absolute bottom-0 right-0 w-80 h-80 bg-yellow-500/50 rounded-full filter blur-3xl opacity-10 animate-pulse pointer-events-none" style={{ animationDelay: '15s' }}></div>

      {/* Header / Brand */}
      <header className="p-6 text-center lg:text-left max-w-7xl mx-auto w-full z-10">
        <div className="inline-flex items-center gap-3">
          <div className="font-space font-bold bg-brand-yellow text-brand-blue h-8 w-8 rounded-lg shadow-lg flex items-center justify-center">
            R
          </div>
          <span className="font-space font-bold text-lg tracking-tight">
            Resi<span className="text-brand-yellow">clean</span>
          </span>
        </div>
      </header>

      {/* Login Form Container */}
      <main className="grow flex items-center justify-center px-4 py-8 z-10">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-md rounded-2xl p-8 border border-white/10 shadow-2xl transition duration-300 hover:shadow-brand-yellow/10">
          {/* Greeting Header */}
          <div className="text-center mb-8">
            <h2 className="font-space font-bold text-3xl mb-1.5 tracking-tight text-white">Dashboard Admin</h2>
            <p className="text-white/70 text-sm">Masuk untuk mengelola pesanan cuci sepatu Anda</p>
          </div>

          {/* Live Error Message Container */}
          {errorMsg && (
            <div className="mb-6 bg-red-500/20 border border-red-500/50 text-red-100 text-sm p-4 rounded-xl flex items-start gap-3">
              <i className="fa-solid fa-circle-exclamation mt-0.5 text-red-400"></i>
              <div className="flex-1">
                <p className="font-semibold">Gagal Masuk</p>
                <p className="text-xs text-white/80 mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
                Email Admin
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-white/50">
                  <i className="fa-solid fa-envelope"></i>
                </span>
                <input
                  type="email"
                  id="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-white/5 border border-white/20 rounded-xl py-3 pl-11 pr-4 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:border-transparent transition"
                  placeholder="admin@resiclean.com"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-white/80 uppercase tracking-wider mb-2">
                Kata Sandi
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-white/50">
                  <i className="fa-solid fa-lock"></i>
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  id="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-white/5 border border-white/20 rounded-xl py-3 pl-11 pr-12 text-white placeholder-white/40 focus:outline-none focus:ring-2 focus:ring-brand-yellow focus:border-transparent transition"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-white/50 hover:text-white transition cursor-pointer"
                >
                  <i className={`fa-solid ${showPassword ? 'fa-eye-slash' : 'fa-eye'}`}></i>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-yellow hover:bg-yellow-400 text-brand-blue font-bold py-3.5 px-4 rounded-xl shadow-lg shadow-brand-yellow/20 hover:shadow-brand-yellow/40 transform active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-70 cursor-pointer"
            >
              {loading ? (
                <>
                  <i className="fa-solid fa-spinner animate-spin"></i>
                  <span>Sedang Masuk...</span>
                </>
              ) : (
                <>
                  <span>Masuk Sekarang</span>
                  <i className="fa-solid fa-arrow-right-to-bracket"></i>
                </>
              )}
            </button>
          </form>
        </div>
      </main>

      {/* Footer */}
      <footer className="p-6 text-center text-xs text-white/40 z-10">
        <p>&copy; 2026 Resiclean. All rights reserved.</p>
      </footer>
    </div>
  )
}
