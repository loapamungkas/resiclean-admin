import { useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { supabase } from '../supabaseClient.js'

export default function ProtectedRoute({ children }) {
  const [status, setStatus] = useState('checking') // 'checking' | 'authed' | 'guest'

  useEffect(() => {
    let isMounted = true

    async function checkSession() {
      const { data, error } = await supabase.auth.getSession()
      if (!isMounted) return
      if (error || !data.session) {
        setStatus('guest')
      } else {
        setStatus('authed')
      }
    }

    checkSession()

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!isMounted) return
      setStatus(session ? 'authed' : 'guest')
    })

    return () => {
      isMounted = false
      listener.subscription.unsubscribe()
    }
  }, [])

  if (status === 'checking') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-slate">
        <i className="fa-solid fa-spinner animate-spin text-3xl text-brand-blue"></i>
      </div>
    )
  }

  if (status === 'guest') {
    return <Navigate to="/login" replace />
  }

  return children
}
