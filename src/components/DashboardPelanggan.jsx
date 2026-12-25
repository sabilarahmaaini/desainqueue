
import { useCallback, useEffect, useMemo, useState } from 'react'
import { supabase } from '../supabaseClient'

const STATUS_AKTIF = [
  'Menunggu',
  'Diterima',
  'Diproses',
  'Menunggu Review',
  'Revisi',
]

const TAHAPAN = [
  'Menunggu',
  'Diterima',
  'Diproses',
  'Menunggu Review',
  'Selesai',
]

const JENIS_DESAIN = [
  'Poster / Flyer',
  'Banner / Spanduk',
  'Feed / Story Sosmed',
  'Sertifikat',
  'Logo',
  'Lainnya',
]

const MENU = [
  { id: 'beranda', label: 'Beranda', icon: '▦' },
  { id: 'buat', label: 'Buat Pesanan', icon: '+' },
  { id: 'pesanan', label: 'Pesanan Saya', icon: '▤' },
]

const formatTanggal = (tanggal) => {
  if (!tanggal) return '-'
  return new Date(tanggal).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

const formatWaktu = (tanggal) => {
  if (!tanggal) return '-'
  return new Date(tanggal).toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const statusClass = (status) => {
  const styles = {
    Menunggu: 'border-amber-200 bg-amber-50 text-amber-700',
    Diterima: 'border-sky-200 bg-sky-50 text-sky-700',
    Diproses: 'border-blue-200 bg-blue-50 text-blue-700',
    'Menunggu Review': 'border-violet-200 bg-violet-50 text-violet-700',
    Revisi: 'border-rose-200 bg-rose-50 text-rose-700',
    Selesai: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  }
  return styles[status] || 'border-slate-200 bg-slate-50 text-slate-600'
}

function StatusBadge({ status }) {
  return (
    <span className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusClass(status)}`}>
      {status || 'Menunggu'}
    </span>
  )
}

function Sidebar({ menuAktif, setMenuAktif }) {
  return (
    <aside className="flex w-full shrink-0 flex-col rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm lg:sticky lg:top-[82px] lg:min-h-[calc(100vh-105px)] lg:w-[235px]">
      <div className="mb-4 border-b border-slate-100 px-2 pb-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-600">
          Menu Utama
        </p>
        <h2 className="mt-1.5 text-base font-semibold text-slate-800">
          Dashboard Pelanggan
        </h2>
      </div>

      <nav className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:flex lg:flex-col">
        {MENU.map((menu) => (
          <button
            key={menu.id}
            onClick={() => setMenuAktif(menu.id)}
            className={`flex min-h-[45px] items-center gap-3 rounded-xl px-3 py-3 text-left text-xs font-semibold transition ${
              menuAktif === menu.id
                ? 'bg-sky-600 text-white shadow-sm shadow-sky-200'
                : 'text-slate-500 hover:bg-sky-50 hover:text-sky-700'
            }`}
          >
            <span className="w-5 text-center text-base">{menu.icon}</span>
            <span className="min-w-0">{menu.label}</span>
            {menuAktif === menu.id && (
              <span className="ml-auto hidden text-xs lg:block">●</span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-4 rounded-xl bg-sky-50/80 p-3 lg:mt-auto">
        <p className="text-xs font-semibold text-sky-800">DesainQueue</p>
        <p className="mt-1 text-[10px] leading-relaxed text-slate-500">
          Sistem Manajemen Antrean Desain
        </p>
      </div>
    </aside>
  )
}

function StatCard({ label, value, icon, color }) {
  return (
    <div className="rounded-xl border border-slate-200/80 bg-white/75 px-4 py-3.5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-[11px] font-medium text-slate-500">{label}</p>
        <span className={`text-base ${color}`}>{icon}</span>
      </div>
      <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-800">
        {value}
      </p>
    </div>
  )
}

function Kosong({ teks }) {
  return (
    <div className="px-4 py-10 text-center text-xs text-slate-400">
      {teks}
    </div>
  )
}

function TabelRiwayat({ data, onLihatSemua }) {
  return (
    <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white/75 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4">
        <div>
          <h2 className="text-sm font-bold text-slate-800">Pesanan Terbaru</h2>
          <p className="mt-1 text-[11px] text-slate-400">
            Riwayat pesanan yang baru dibuat.
          </p>
        </div>
        <button
          onClick={onLihatSemua}
          className="text-[11px] font-semibold text-sky-700 hover:underline"
        >
          Lihat semua →
        </button>
      </div>

      <div className="w-full overflow-x-auto">
        <table className="w-full min-w-[580px] text-left text-xs">
          <thead className="border-y border-slate-200/80 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Kode Tiket</th>
              <th className="px-4 py-3 font-semibold">Judul Desain</th>
              <th className="px-4 py-3 font-semibold">Tanggal</th>
              <th className="px-4 py-3 font-semibold">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {data.length === 0 ? (
              <tr><td colSpan="4"><Kosong teks="Kamu belum memiliki pesanan." /></td></tr>
            ) : (
              data.map((order) => (
                <tr key={order.id} className="transition hover:bg-sky-50/40">
                  <td className="px-4 py-3 font-semibold text-sky-700">
                    {order.kode_tiket || '-'}
                  </td>
                  <td className="px-4 py-3 font-semibold text-slate-700">
                    {order.judul_desain}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-slate-500">
                    {formatTanggal(order.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={order.status} />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default function DashboardPelanggan({ session, profile }) {
  const [menuAktif, setMenuAktif] = useState('beranda')
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)

  const [judul, setJudul] = useState('')
  const [jenis, setJenis] = useState(JENIS_DESAIN[0])
  const [catatan, setCatatan] = useState('')
  const [referensi, setReferensi] = useState('')

  const [submitting, setSubmitting] = useState(false)
  const [responsId, setResponsId] = useState(null)
  const [catatanRevisi, setCatatanRevisi] = useState({})
  const [pesan, setPesan] = useState({ teks: '', tipe: '' })

  const tampilPesan = (teks, tipe = 'success') => {
    setPesan({ teks, tipe })
    window.clearTimeout(tampilPesan.timer)
    tampilPesan.timer = window.setTimeout(() => {
      setPesan({ teks: '', tipe: '' })
    }, 4000)
  }

  const ambilOrders = useCallback(async () => {
    if (!session?.user?.id) return

    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .eq('user_id', session.user.id)
      .order('created_at', { ascending: false })

    if (error) {
      console.error(error)
      tampilPesan('Gagal mengambil data pesanan.', 'error')
      return
    }

    setOrders(data || [])
  }, [session?.user?.id])

  useEffect(() => {
    let aktif = true

    const muat = async () => {
      setLoading(true)
      await ambilOrders()
      if (aktif) setLoading(false)
    }

    muat()

    const channel = supabase
      .channel(`customer-orders-${session?.user?.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `user_id=eq.${session?.user?.id}`,
        },
        () => ambilOrders()
      )
      .subscribe()

    return () => {
      aktif = false
      supabase.removeChannel(channel)
    }
  }, [ambilOrders, session?.user?.id])

  const antreanAktif = useMemo(() => {
    return orders
      .filter((order) => STATUS_AKTIF.includes(order.status || 'Menunggu'))
      .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
      .map((order, index) => ({
        ...order,
        nomor_antrean: index + 1,
      }))
  }, [orders])

  const statistik = useMemo(() => ({
    total: orders.length,
    aktif: antreanAktif.length,
    selesai: orders.filter((order) => order.status === 'Selesai').length,
  }), [orders, antreanAktif])

  const pesananTerbaru = orders.slice(0, 5)

  const nomorAntrean = (orderId) => {
    const ditemukan = antreanAktif.find((order) => order.id === orderId)
    return ditemukan?.nomor_antrean ?? null
  }

  const buatOrder = async (e) => {
    e.preventDefault()

    if (!judul.trim()) {
      tampilPesan('Judul desain wajib diisi.', 'error')
      return
    }

    const linkReferensi = referensi.trim()

    if (linkReferensi) {
      try {
        const url = new URL(linkReferensi)
        if (!['http:', 'https:'].includes(url.protocol)) throw new Error()
      } catch {
        tampilPesan('Link referensi harus berupa URL yang valid.', 'error')
        return
      }
    }

    setSubmitting(true)

    const kodeTiket = `DQ-${Date.now().toString().slice(-8)}`

    const { error } = await supabase.from('orders').insert({
      user_id: session.user.id,
      kode_tiket: kodeTiket,
      judul_desain: judul.trim(),
      jenis_desain: jenis,
      catatan: catatan.trim() || null,
      link_referensi: linkReferensi || null,
      status: 'Menunggu',
    })

    setSubmitting(false)

    if (error) {
      console.error(error)
      tampilPesan('Pesanan gagal dikirim. Silakan coba kembali.', 'error')
      return
    }

    setJudul('')
    setJenis(JENIS_DESAIN[0])
    setCatatan('')
    setReferensi('')

    tampilPesan('Pesanan berhasil dikirim.')
    await ambilOrders()
    setMenuAktif('pesanan')
  }

  const renderProgress = (status) => {
    const indexAktif = TAHAPAN.indexOf(status)

    if (status === 'Revisi') {
      return (
        <div className="mt-3 rounded-lg border border-rose-100 bg-rose-50/70 px-3 py-2.5">
          <p className="text-[11px] font-semibold text-rose-700">
            Desain sedang menunggu perbaikan.
          </p>
        </div>
      )
    }

    return (
      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between">
          <p className="text-[10px] font-bold text-slate-500">
            Progres pengerjaan
          </p>
          <p className="text-[10px] text-slate-400">
            {indexAktif >= 0 ? `${indexAktif + 1} dari ${TAHAPAN.length}` : '-'}
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {TAHAPAN.map((tahap, index) => {
            const selesai = indexAktif >= index

            return (
              <div key={tahap} className="min-w-0 flex-1">
                <div className={`h-1.5 rounded-full ${selesai ? 'bg-sky-500' : 'bg-slate-200'}`} />
                <p className={`mt-1.5 truncate text-[9px] ${selesai ? 'font-semibold text-sky-700' : 'text-slate-400'}`}>
                  {tahap}
                </p>
              </div>
            )
          })}
        </div>
      </div>
    )
  }

  const responsPesanan = async (order, action) => {
    const note = (catatanRevisi[order.id] || '').trim()

    if (action === 'revisi' && !note) {
      tampilPesan('Tuliskan catatan revisi terlebih dahulu.', 'error')
      return
    }

    setResponsId(order.id)

    const { error } = await supabase.rpc('respons_pesanan_pelanggan', {
      p_order_id: order.id,
      p_action: action,
      p_note: action === 'revisi' ? note : null,
    })

    setResponsId(null)

    if (error) {
      console.error(error)
      tampilPesan(
        error.message || 'Respons gagal dikirim. Silakan coba kembali.',
        'error'
      )
      return
    }

    setCatatanRevisi((prev) => ({ ...prev, [order.id]: '' }))
    tampilPesan(
      action === 'setuju'
        ? 'Desain berhasil disetujui.'
        : 'Permintaan revisi berhasil dikirim.'
    )

    await ambilOrders()
  }

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center text-xs text-slate-500">
        Memuat dashboard...
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 font-sans lg:flex-row lg:items-stretch">
      <Sidebar menuAktif={menuAktif} setMenuAktif={setMenuAktif} />

      <main className="min-w-0 flex-1 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-sky-600">
              DesainQueue / Pelanggan
            </p>
            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-800">
              {MENU.find((m) => m.id === menuAktif)?.label}
            </h1>
            <p className="mt-1 text-[11px] text-slate-500">
              Selamat datang, {profile?.nama || 'Pelanggan'}.
            </p>
          </div>

          <button
            onClick={ambilOrders}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[11px] font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50"
          >
            ↻ Perbarui Data
          </button>
        </div>

        {pesan.teks && (
          <div
            role="alert"
            className={`rounded-lg border px-3 py-2.5 text-[11px] ${
              pesan.tipe === 'error'
                ? 'border-rose-200 bg-rose-50 text-rose-700'
                : 'border-emerald-200 bg-emerald-50 text-emerald-700'
            }`}
          >
            {pesan.teks}
          </div>
        )}

        {menuAktif === 'beranda' && (
          <div className="space-y-4">
            <section className="rounded-xl border border-sky-100 bg-gradient-to-r from-sky-50 to-white p-5 shadow-sm">
              <p className="text-[10px] font-bold uppercase tracking-wider text-sky-600">
                Portal Pelanggan
              </p>
              <h2 className="mt-2 text-base font-bold text-slate-800 sm:text-lg">
                Atur pesanan desain dengan lebih mudah.
              </h2>
              <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
                Buat pesanan, pantau proses pengerjaan, dan lihat hasil desain melalui satu dashboard.
              </p>
              <button
                onClick={() => setMenuAktif('buat')}
                className="mt-4 rounded-lg bg-sky-600 px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-sky-700"
              >
                + Buat Pesanan
              </button>
            </section>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <StatCard label="Total Pesanan" value={statistik.total} icon="▤" color="text-sky-600" />
              <StatCard label="Antrean Aktif" value={statistik.aktif} icon="◷" color="text-amber-500" />
              <div className="col-span-2 sm:col-span-1">
                <StatCard label="Pesanan Selesai" value={statistik.selesai} icon="✓" color="text-emerald-600" />
              </div>
            </div>

            <TabelRiwayat
              data={pesananTerbaru}
              onLihatSemua={() => setMenuAktif('pesanan')}
            />

            <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white/75 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-800">Posisi Antrean Saya</h2>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Urutan pesanan aktif pada akun ini berdasarkan waktu pesanan masuk.
                  </p>
                </div>
                <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-700">
                  {antreanAktif.length} aktif
                </span>
              </div>

              <div className="w-full overflow-x-auto">
                <table className="w-full min-w-[550px] text-left text-xs">
                  <thead className="border-y border-slate-200/80 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-4 py-3 font-semibold">No. Antrean</th>
                      <th className="px-4 py-3 font-semibold">Kode Tiket</th>
                      <th className="px-4 py-3 font-semibold">Judul Desain</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {antreanAktif.length === 0 ? (
                      <tr><td colSpan="4"><Kosong teks="Tidak ada pesanan yang sedang dalam antrean." /></td></tr>
                    ) : (
                      antreanAktif.map((order) => (
                        <tr key={order.id} className="transition hover:bg-sky-50/40">
                          <td className="px-4 py-3 font-bold text-sky-700">
                            #{order.nomor_antrean}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {order.kode_tiket}
                          </td>
                          <td className="px-4 py-3 font-semibold text-slate-700">
                            {order.judul_desain}
                          </td>
                          <td className="px-4 py-3">
                            <StatusBadge status={order.status} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {menuAktif === 'buat' && (
          <section className="mx-auto w-full max-w-3xl overflow-hidden rounded-xl border border-slate-200/80 bg-white/75 shadow-sm">
            <div className="border-b border-slate-100 px-5 py-4">
              <h2 className="text-sm font-bold text-slate-800">Buat Pesanan Desain</h2>
              <p className="mt-1 text-[11px] text-slate-400">
                Lengkapi informasi desain yang ingin kamu pesan.
              </p>
            </div>

            <form onSubmit={buatOrder} className="space-y-4 p-5">
              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                  Judul Desain <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                  placeholder="Contoh: Poster Promosi Produk"
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none transition focus:border-sky-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                  Jenis Desain
                </label>
                <select
                  value={jenis}
                  onChange={(e) => setJenis(e.target.value)}
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none transition focus:border-sky-400"
                >
                  {JENIS_DESAIN.map((item) => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                  Brief / Catatan Desain
                </label>
                <textarea
                  rows={4}
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  placeholder="Jelaskan konsep, warna, ukuran, teks, atau kebutuhan desain..."
                  className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none transition focus:border-sky-400"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                  Link Referensi (Opsional)
                </label>
                <input
                  type="url"
                  value={referensi}
                  onChange={(e) => setReferensi(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none transition focus:border-sky-400"
                />
                <p className="mt-1.5 text-[10px] text-slate-400">
                  Masukkan tautan gambar atau contoh desain jika ada.
                </p>
              </div>

              <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => setMenuAktif('beranda')}
                  className="rounded-lg border border-slate-200 px-4 py-2.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-sky-600 px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting ? 'Mengirim...' : 'Kirim Pesanan'}
                </button>
              </div>
            </form>
          </section>
        )}

        {menuAktif === 'pesanan' && (
          <div className="space-y-3">
            <section className="rounded-xl border border-slate-200/80 bg-white/75 px-4 py-4 shadow-sm">
              <h2 className="text-sm font-bold text-slate-800">Pesanan Saya</h2>
              <p className="mt-1 text-[11px] text-slate-400">
                Lihat status, nomor antrean, dan hasil desain pesananmu.
              </p>
            </section>

            {orders.length === 0 ? (
              <section className="rounded-xl border border-slate-200/80 bg-white/75">
                <Kosong teks="Kamu belum memiliki pesanan desain." />
              </section>
            ) : (
              orders.map((order) => {
                const nomor = nomorAntrean(order.id)
                const bisaReview =
                  order.status === 'Menunggu Review' && Boolean(order.link_preview)

                return (
                  <section key={order.id} className="rounded-xl border border-slate-200/80 bg-white/75 p-4 shadow-sm">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-sky-700">
                          {order.kode_tiket || '-'}
                        </p>
                        <h3 className="mt-1 text-sm font-bold text-slate-800">
                          {order.judul_desain}
                        </h3>
                        <p className="mt-1 text-[11px] text-slate-500">
                          {order.jenis_desain || '-'} · {formatTanggal(order.created_at)}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {nomor !== null && (
                          <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-700">
                            Antrean #{nomor}
                          </span>
                        )}
                        <StatusBadge status={order.status} />
                      </div>
                    </div>

                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      <div className="rounded-lg bg-slate-50 px-3 py-2.5">
                        <p className="text-[10px] font-bold text-slate-500">Tanggal Pesanan</p>
                        <p className="mt-1 text-[11px] text-slate-700">
                          {formatWaktu(order.created_at)}
                        </p>
                      </div>
                      <div className="rounded-lg bg-slate-50 px-3 py-2.5">
                        <p className="text-[10px] font-bold text-slate-500">Pembaruan Terakhir</p>
                        <p className="mt-1 text-[11px] text-slate-700">
                          {formatWaktu(order.updated_at || order.created_at)}
                        </p>
                      </div>
                    </div>

                    {order.catatan && (
                      <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2.5">
                        <p className="text-[10px] font-bold text-slate-500">Brief / Catatan</p>
                        <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-slate-600">
                          {order.catatan}
                        </p>
                      </div>
                    )}

                    {order.link_referensi && (
                      <a
                        href={order.link_referensi}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-3 inline-block text-[11px] font-semibold text-sky-700 hover:underline"
                      >
                        Lihat link referensi ↗
                      </a>
                    )}

                    {renderProgress(order.status)}

                    {order.link_preview && (
                      <div className="mt-4 rounded-lg border border-violet-100 bg-violet-50/50 p-3">
                        <p className="text-[11px] font-bold text-violet-700">
                          Preview Desain
                        </p>
                        <p className="mt-1 text-[10px] text-slate-500">
                          Admin telah mengirimkan preview untuk diperiksa.
                        </p>
                        <a
                          href={order.link_preview}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block rounded-lg border border-violet-200 bg-white px-3 py-2 text-[10px] font-bold text-violet-700 transition hover:bg-violet-100"
                        >
                          Buka Preview ↗
                        </a>
                      </div>
                    )}

                    {order.link_final && (
                      <div className="mt-3 rounded-lg border border-emerald-100 bg-emerald-50/60 p-3">
                        <p className="text-[11px] font-bold text-emerald-700">
                          Hasil Akhir Desain
                        </p>
                        <a
                          href={order.link_final}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-block text-[11px] font-bold text-emerald-700 hover:underline"
                        >
                          Lihat / Unduh Desain Akhir ↗
                        </a>
                      </div>
                    )}

                    {order.catatan_revisi && (
                      <div className="mt-3 rounded-lg border border-rose-100 bg-rose-50/60 p-3">
                        <p className="text-[10px] font-bold text-rose-700">
                          Catatan Revisi
                        </p>
                        <p className="mt-1 whitespace-pre-wrap text-xs text-rose-700">
                          {order.catatan_revisi}
                        </p>
                      </div>
                    )}

                    {bisaReview && (
                      <div className="mt-4 rounded-xl border border-violet-200/80 bg-violet-50/40 p-4">
                        <p className="text-xs font-bold text-slate-700">
                          Tinjau Hasil Desain
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
                          Jika desain sudah sesuai, pilih Setujui Desain. Jika masih ada yang perlu diperbaiki, tuliskan catatan revisi.
                        </p>

                        <label className="mb-1.5 mt-3 block text-[10px] font-bold text-slate-600">
                          Catatan Revisi (isi jika meminta revisi)
                        </label>
                        <textarea
                          rows={3}
                          value={catatanRevisi[order.id] || ''}
                          onChange={(e) => setCatatanRevisi((prev) => ({
                            ...prev,
                            [order.id]: e.target.value,
                          }))}
                          placeholder="Jelaskan bagian desain yang ingin diperbaiki..."
                          className="w-full resize-y rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-violet-400"
                        />

                        <div className="mt-3 flex flex-wrap justify-end gap-2">
                          <button
                            onClick={() => responsPesanan(order, 'revisi')}
                            disabled={responsId === order.id}
                            className="rounded-lg border border-rose-200 bg-white px-3.5 py-2.5 text-[10px] font-bold text-rose-700 transition hover:bg-rose-50 disabled:opacity-50"
                          >
                            Minta Revisi
                          </button>
                          <button
                            onClick={() => responsPesanan(order, 'setuju')}
                            disabled={responsId === order.id}
                            className="rounded-lg bg-emerald-600 px-3.5 py-2.5 text-[10px] font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                          >
                            {responsId === order.id ? 'Mengirim...' : 'Setujui Desain'}
                          </button>
                        </div>
                      </div>
                    )}
                  </section>
                )
              })
            )}
          </div>
        )}
      </main>
    </div>
  )
}
