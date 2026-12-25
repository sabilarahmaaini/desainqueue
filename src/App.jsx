import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabaseClient'
import Auth from './components/Auth'
import DashboardPelanggan from './components/DashboardPelanggan'
import DashboardAdmin from './components/DashboardAdmin'

export default function App() {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  const ambilProfile = useCallback(async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, nama, role')
      .eq('id', userId)
      .single()

    if (error) {
      console.error('Gagal mengambil profil:', error)
      setProfile({
        id: userId,
        nama: 'Pengguna',
        role: 'pelanggan',
      })
    } else {
      setProfile(data)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    let aktif = true

    const init = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (!aktif) return

      if (error) {
        console.error('Gagal mengambil sesi:', error)
        setLoading(false)
        return
      }

      const sesiAwal = data.session
      setSession(sesiAwal)

      if (sesiAwal?.user) {
        await ambilProfile(sesiAwal.user.id)
      } else {
        setLoading(false)
      }
    }

    init()

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, sesiBaru) => {
        if (!aktif) return

        setSession(sesiBaru)

        if (!sesiBaru) {
          setProfile(null)
          setLoading(false)
          return
        }

        setLoading(true)

        // Menghindari pemanggilan Supabase langsung di dalam callback auth.
        Promise.resolve().then(() => {
          if (aktif) ambilProfile(sesiBaru.user.id)
        })
      }
    )

    return () => {
      aktif = false
      listener.subscription.unsubscribe()
    }
  }, [ambilProfile])

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) {
      console.error('Gagal keluar:', error)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#F5F8FA]">
        <div className="text-center">
          <div className="mx-auto mb-3 h-7 w-7 animate-spin rounded-full border-2 border-sky-200 border-t-sky-600" />
          <p className="text-xs text-slate-500">Memuat DesainQueue...</p>
        </div>
      </div>
    )
  }

  if (!session) return <Auth />

  return (
    <div className="min-h-screen bg-[#F5F8FA] text-[13px] text-[#263746]">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-[58px] max-w-[1400px] items-center justify-between px-4 sm:px-7">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#168BCC] text-[11px] font-bold text-white">
              DQ
            </div>

            <div>
              <h1 className="text-sm font-bold leading-tight text-[#16324F]">
                DesainQueue
              </h1>
              <p className="text-[10px] text-slate-400">
                {profile?.role === 'admin'
                  ? 'Panel Administrator'
                  : 'Portal Pelanggan'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-slate-500 sm:block">
              Halo,{' '}
              <strong className="font-semibold text-slate-700">
                {profile?.nama || 'Pengguna'}
              </strong>
            </span>

            <button
              onClick={handleLogout}
              className="rounded-md bg-[#EB3345] px-3 py-2 text-[11px] font-semibold text-white transition hover:bg-red-600"
            >
              Keluar
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-3 py-4 sm:px-7 sm:py-5">
        {profile?.role === 'admin' ? (
          <DashboardAdmin />
        ) : (
          <DashboardPelanggan session={session} profile={profile} />
        )}
      </main>
    </div>
  )
}