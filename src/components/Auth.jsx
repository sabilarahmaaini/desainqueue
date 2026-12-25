
import { useState } from 'react'
import { supabase } from '../supabaseClient'

export default function Auth() {
  const [isRegister, setIsRegister] = useState(false)
  const [nama, setNama] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [pesan, setPesan] = useState({ teks: '', tipe: '' })

  const handleSubmit = async (e) => {
    e.preventDefault()

    setLoading(true)
    setPesan({ teks: '', tipe: '' })

    try {
      if (isRegister) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: {
            data: {
              nama: nama.trim(),
            },
          },
        })

        if (error) throw error

        setPesan({
          teks: data.session
            ? 'Pendaftaran berhasil. Silakan masuk.'
            : 'Pendaftaran berhasil. Silakan cek email untuk verifikasi akun.',
          tipe: 'sukses',
        })

        if (data.session) {
          setIsRegister(false)
          setPassword('')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

        if (error) throw error
      }
    } catch (error) {
      setPesan({
        teks: isRegister
          ? error.message
          : 'Email atau password salah. Silakan periksa kembali.',
        tipe: 'error',
      })
    } finally {
      setLoading(false)
    }
  }

  const pindahMode = () => {
    setIsRegister((prev) => !prev)
    setPesan({ teks: '', tipe: '' })
    setNama('')
    setPassword('')
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F3F8FC] px-4 py-8">
      <section className="w-full max-w-[440px] rounded-2xl border border-slate-200/80 bg-white px-6 py-8 shadow-[0_12px_40px_rgba(30,64,100,0.08)] sm:px-9 sm:py-9">
        {/* Logo dan identitas aplikasi */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#168BCC] text-lg font-extrabold text-white shadow-md shadow-sky-200">
            DQ
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#16324F]">
            DesainQueue
          </h1>

          <p className="mt-1.5 text-xs text-slate-400">
            Sistem Manajemen Antrean Desain
          </p>
        </div>

        {/* Pesan berhasil atau gagal */}
        {pesan.teks && (
          <div
            role="alert"
            className={`mb-5 rounded-lg border px-3.5 py-3 text-xs leading-relaxed ${
              pesan.tipe === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {pesan.teks}
          </div>
        )}

        {/* Form login dan pendaftaran */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isRegister && (
            <div>
              <label
                htmlFor="nama"
                className="mb-1.5 block text-xs font-semibold text-slate-600"
              >
                Nama Lengkap
              </label>

              <input
                id="nama"
                type="text"
                required
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Masukkan nama lengkap"
                autoComplete="name"
                className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="email"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Email
            </label>

            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="nama@email.com"
              autoComplete="email"
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-1.5 block text-xs font-semibold text-slate-600"
            >
              Password
            </label>

            <input
              id="password"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={isRegister ? 'Minimal 6 karakter' : 'Masukkan password'}
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              className="w-full rounded-xl border border-slate-200 bg-[#F5F8FC] px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="mt-2 w-full rounded-xl bg-[#168BCC] py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0878B9] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? 'Memproses...'
              : isRegister
                ? 'Buat Akun'
                : 'Masuk'}
          </button>
        </form>

        {/* Pindah mode login / daftar */}
        <p className="mt-6 text-center text-xs text-slate-500">
          {isRegister ? 'Sudah memiliki akun?' : 'Belum memiliki akun?'}{' '}
          <button
            type="button"
            onClick={pindahMode}
            className="font-semibold text-[#168BCC] transition hover:text-[#EB3345]"
          >
            {isRegister ? 'Masuk di sini' : 'Daftar sekarang'}
          </button>
        </p>

        <p className="mt-8 text-center text-[11px] text-slate-400">
          © 2026 DesainQueue
        </p>
      </section>
    </main>
  )
}
