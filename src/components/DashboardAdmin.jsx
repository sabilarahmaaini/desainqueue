
import { useEffect, useMemo, useRef, useState } from 'react'
import { supabase } from '../supabaseClient'

const DAFTAR_STATUS = [
  'Menunggu',
  'Diterima',
  'Diproses',
  'Menunggu Review',
  'Revisi',
  'Selesai',
]

const STATUS_AKTIF = [
  'Menunggu',
  'Diterima',
  'Diproses',
  'Menunggu Review',
  'Revisi',
]

const MENU = [
  { id: 'ringkasan', label: 'Ringkasan', icon: '▦' },
  { id: 'antrian', label: 'Antrian Desain', icon: '◷' },
  { id: 'pesanan', label: 'Kelola Pesanan', icon: '▤' },
  { id: 'pelanggan', label: 'Data Pelanggan', icon: '♙' },
]

const formatTanggal = (tanggal) => {
  if (!tanggal) return '-'

  return new Date(tanggal).toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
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
    <span
      className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] font-semibold ${statusClass(status)}`}
    >
      {status || 'Menunggu'}
    </span>
  )
}

function Sidebar({ menuAktif, setMenuAktif }) {
  return (
    <aside className="flex w-full shrink-0 flex-col rounded-2xl border border-slate-200/80 bg-white/80 p-4 shadow-sm lg:sticky lg:top-[82px] lg:h-[calc(100vh-105px)] lg:min-h-[calc(100vh-105px)] lg:self-start lg:w-[235px]">
      <div className="mb-4 border-b border-slate-100 px-2 pb-4">
        <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-sky-600">
          Menu Utama
        </p>

        <h2 className="mt-1.5 text-base font-semibold text-slate-800">
          Dashboard Admin
        </h2>
      </div>

      <nav className="grid grid-cols-2 gap-2 sm:grid-cols-4 lg:flex lg:flex-col">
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
            <span className="w-5 text-center text-base">
              {menu.icon}
            </span>

            <span className="min-w-0">{menu.label}</span>

            {menuAktif === menu.id && (
              <span className="ml-auto hidden text-xs lg:block">●</span>
            )}
          </button>
        ))}
      </nav>

      <div className="mt-4 rounded-xl bg-sky-50/80 p-3 lg:mt-auto">
        <p className="text-xs font-semibold text-sky-800">
          DesainQueue
        </p>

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
        <p className="text-[11px] font-medium text-slate-500">
          {label}
        </p>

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

function TabelPesanan({
  data,
  pakaiAntrean = false,
  tampilkanAksi = false,
  onKelola,
}) {
  return (
    <div className="w-full overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-xs">
        <thead className="border-y border-slate-200/80 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
          <tr>
            {pakaiAntrean && (
              <th className="px-4 py-3 font-semibold">No.</th>
            )}

            <th className="px-4 py-3 font-semibold">Kode Tiket</th>
            <th className="px-4 py-3 font-semibold">Desain</th>
            <th className="px-4 py-3 font-semibold">Jenis</th>
            <th className="px-4 py-3 font-semibold">Tanggal</th>
            <th className="px-4 py-3 font-semibold">Status</th>

            {tampilkanAksi && (
              <th className="px-4 py-3 text-right font-semibold">
                Aksi
              </th>
            )}
          </tr>
        </thead>

        <tbody className="divide-y divide-slate-100">
          {data.length === 0 ? (
            <tr>
              <td colSpan={(pakaiAntrean ? 6 : 5) + (tampilkanAksi ? 1 : 0)}>
                <Kosong teks="Belum ada pesanan." />
              </td>
            </tr>
          ) : (
            data.map((order) => (
              <tr
                key={order.id}
                className="transition hover:bg-sky-50/40"
              >
                {pakaiAntrean && (
                  <td className="px-4 py-3 font-bold text-sky-700">
                    #{order.nomor_antrean}
                  </td>
                )}

                <td className="px-4 py-3 font-semibold text-sky-700">
                  {order.kode_tiket || '-'}
                </td>

                <td className="px-4 py-3">
                  <p className="font-semibold text-slate-700">
                    {order.judul_desain || '-'}
                  </p>

                  <p className="mt-1 max-w-[220px] truncate text-[10px] text-slate-400">
                    {order.catatan || 'Tidak ada catatan'}
                  </p>
                </td>

                <td className="px-4 py-3 text-slate-600">
                  {order.jenis_desain || '-'}
                </td>

                <td className="whitespace-nowrap px-4 py-3 text-slate-500">
                  {formatTanggal(order.created_at)}
                </td>

                <td className="px-4 py-3">
                  <StatusBadge status={order.status} />
                </td>

                {tampilkanAksi && (
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => onKelola(order)}
                      className="rounded-lg border border-sky-200 px-3 py-1.5 text-[10px] font-semibold text-sky-700 transition hover:bg-sky-50"
                    >
                      Kelola
                    </button>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}

export default function DashboardAdmin() {
  const [menuAktif, setMenuAktif] = useState('ringkasan')
  const [orders, setOrders] = useState([])
  const [pelanggan, setPelanggan] = useState([])
  const [loading, setLoading] = useState(true)

  const [search, setSearch] = useState('')
  const [filterStatus, setFilterStatus] = useState('Semua')

  const [previewInputs, setPreviewInputs] = useState({})
  const [statusInputs, setStatusInputs] = useState({})

  // Edit dilakukan secara terpisah untuk setiap kartu.
  const [editingIds, setEditingIds] = useState({})
  const [savingIds, setSavingIds] = useState({})

  // Ref digunakan agar realtime Supabase mengetahui kartu
  // mana yang sedang diedit.
  const editingIdsRef = useRef({})

  const [pesan, setPesan] = useState({ teks: '', tipe: '' })

  const tampilPesan = (teks, tipe = 'success') => {
    setPesan({ teks, tipe })

    window.clearTimeout(tampilPesan.timer)

    tampilPesan.timer = window.setTimeout(() => {
      setPesan({ teks: '', tipe: '' })
    }, 3500)
  }

  // Mengubah status edit kartu.
  const ubahModeEdit = (id, aktif) => {
    const berikutnya = { ...editingIdsRef.current }

    if (aktif) {
      berikutnya[id] = true
    } else {
      delete berikutnya[id]
    }

    editingIdsRef.current = berikutnya
    setEditingIds(berikutnya)
  }

  // Mengambil pesanan dari Supabase.
  const ambilOrders = async () => {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Gagal mengambil pesanan:', error)
      tampilPesan('Gagal mengambil data pesanan.', 'error')
      return
    }

    const daftar = data || []

    setOrders(daftar)

    // Perbarui input kartu yang tidak sedang diedit.
    setPreviewInputs((prev) => {
      const berikutnya = { ...prev }

      daftar.forEach((order) => {
        if (!editingIdsRef.current[order.id]) {
          berikutnya[order.id] = order.link_preview || ''
        }
      })

      return berikutnya
    })

    setStatusInputs((prev) => {
      const berikutnya = { ...prev }

      daftar.forEach((order) => {
        if (!editingIdsRef.current[order.id]) {
          berikutnya[order.id] = order.status || 'Menunggu'
        }
      })

      return berikutnya
    })
  }

  // Mengambil data pelanggan.
  const ambilPelanggan = async () => {
    const { data, error } = await supabase
      .from('profiles')
      .select('id, nama, role, created_at')
      .eq('role', 'pelanggan')
      .order('created_at', { ascending: false })

    if (error) {
      console.error('Gagal mengambil pelanggan:', error)
      tampilPesan('Gagal mengambil data pelanggan.', 'error')
      return
    }

    setPelanggan(data || [])
  }

  const muatData = async () => {
    setLoading(true)

    await Promise.all([
      ambilOrders(),
      ambilPelanggan(),
    ])

    setLoading(false)
  }

  useEffect(() => {
    muatData()

    const channel = supabase
      .channel('admin-orders-dashboard')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
        },
        () => {
          ambilOrders()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
      window.clearTimeout(tampilPesan.timer)
    }
  }, [])

  const pesananAktif = useMemo(() => {
    return orders
      .filter((order) =>
        STATUS_AKTIF.includes(order.status || 'Menunggu')
      )
      .sort((a, b) =>
        new Date(a.created_at) - new Date(b.created_at)
      )
      .map((order, index) => ({
        ...order,
        nomor_antrean: index + 1,
      }))
  }, [orders])

  const statistik = useMemo(() => ({
    total: orders.length,

    menunggu: orders.filter(
      (o) => o.status === 'Menunggu'
    ).length,

    proses: orders.filter((o) =>
      ['Diterima', 'Diproses', 'Menunggu Review', 'Revisi'].includes(o.status)
    ).length,

    selesai: orders.filter(
      (o) => o.status === 'Selesai'
    ).length,
  }), [orders])

  const pesananTerbaru = orders.slice(0, 5)

  const pesananTersaring = orders.filter((order) => {
    const cocokStatus =
      filterStatus === 'Semua' || order.status === filterStatus

    const kata = search.toLowerCase()

    const cocokSearch = [
      order.kode_tiket,
      order.judul_desain,
      order.jenis_desain,
    ].some((item) =>
      (item || '').toLowerCase().includes(kata)
    )

    return cocokStatus && cocokSearch
  })

  const pelangganTersaring = pelanggan.filter((user) =>
    (user.nama || '').toLowerCase().includes(search.toLowerCase())
  )

  const jumlahPesananPelanggan = (userId) =>
    orders.filter((order) => order.user_id === userId).length

  // Memulai edit pada satu kartu pesanan.
  const mulaiEdit = (order) => {
    setPreviewInputs((prev) => ({
      ...prev,
      [order.id]: order.link_preview || '',
    }))

    setStatusInputs((prev) => ({
      ...prev,
      [order.id]: order.status || 'Menunggu',
    }))

    ubahModeEdit(order.id, true)
  }

  // Membatalkan edit pada satu kartu pesanan.
  const batalEdit = (order) => {
    setPreviewInputs((prev) => ({
      ...prev,
      [order.id]: order.link_preview || '',
    }))

    setStatusInputs((prev) => ({
      ...prev,
      [order.id]: order.status || 'Menunggu',
    }))

    ubahModeEdit(order.id, false)
  }

  // Menyimpan perubahan hanya untuk satu kartu pesanan.
  const simpanPesanan = async (order) => {
    if (savingIds[order.id]) return

    const statusBaru =
      statusInputs[order.id] ?? order.status ?? 'Menunggu'

    const previewBaru =
      (previewInputs[order.id] ?? order.link_preview ?? '').trim()

    if (!DAFTAR_STATUS.includes(statusBaru)) {
      tampilPesan('Status pesanan tidak valid.', 'error')
      return
    }

    if (previewBaru) {
      try {
        const url = new URL(previewBaru)

        if (!['http:', 'https:'].includes(url.protocol)) {
          throw new Error()
        }
      } catch {
        tampilPesan(
          `Link preview pesanan ${order.kode_tiket} tidak valid.`,
          'error'
        )
        return
      }
    }

    setSavingIds((prev) => ({
      ...prev,
      [order.id]: true,
    }))

    try {
      const { data, error } = await supabase
        .from('orders')
        .update({
          status: statusBaru,
          link_preview: previewBaru || null,
          updated_at: new Date().toISOString(),
        })
        .eq('id', order.id)
        .select('id, status, link_preview')
        .maybeSingle()

      if (error) {
        throw error
      }

      // Memastikan data benar-benar berhasil diperbarui.
      if (!data) {
        throw new Error(
          'Data tidak berhasil diperbarui. Periksa izin update admin di Supabase.'
        )
      }

      // Perbarui tampilan berdasarkan data dari Supabase.
      setOrders((prev) =>
        prev.map((item) =>
          item.id === order.id
            ? {
                ...item,
                status: data.status,
                link_preview: data.link_preview || '',
                updated_at: new Date().toISOString(),
              }
            : item
        )
      )

      setPreviewInputs((prev) => ({
        ...prev,
        [order.id]: data.link_preview || '',
      }))

      setStatusInputs((prev) => ({
        ...prev,
        [order.id]: data.status || 'Menunggu',
      }))

      ubahModeEdit(order.id, false)

      tampilPesan(
        `Pesanan ${order.kode_tiket} berhasil disimpan!`,
        'success'
      )
    } catch (error) {
      console.error('Gagal menyimpan pesanan:', error)

      tampilPesan(
        error.message || 'Gagal menyimpan perubahan pesanan.',
        'error'
      )
    } finally {
      setSavingIds((prev) => {
        const berikutnya = { ...prev }
        delete berikutnya[order.id]
        return berikutnya
      })
    }
  }

  // Tombol Kelola dari antrean menuju kartu pesanan yang dipilih.
  const bukaKelola = (order) => {
    setMenuAktif('pesanan')
    setSearch(order.kode_tiket || '')
    setFilterStatus('Semua')
  }

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center text-xs text-slate-500">
        Memuat dashboard...
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4 font-sans lg:flex-row lg:items-start">
      <Sidebar
        menuAktif={menuAktif}
        setMenuAktif={(menu) => {
          setMenuAktif(menu)
          setSearch('')
          setFilterStatus('Semua')
        }}
      />

      <main className="min-w-0 flex-1 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-sky-600">
              DesainQueue / Admin
            </p>

            <h1 className="mt-1 text-xl font-bold tracking-tight text-slate-800">
              {MENU.find((m) => m.id === menuAktif)?.label}
            </h1>

            <p className="mt-1 text-[11px] text-slate-500">
              Pantau antrean dan kelola pesanan desain pelanggan.
            </p>
          </div>

          <button
            onClick={muatData}
            disabled={Object.values(savingIds).some(Boolean)}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-[11px] font-semibold text-slate-600 shadow-sm transition hover:bg-slate-50 disabled:opacity-50"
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

        {/* RINGKASAN */}
        {menuAktif === 'ringkasan' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
              <StatCard
                label="Total Pesanan"
                value={statistik.total}
                icon="▤"
                color="text-sky-600"
              />

              <StatCard
                label="Menunggu"
                value={statistik.menunggu}
                icon="◷"
                color="text-amber-500"
              />

              <StatCard
                label="Sedang Dikerjakan"
                value={statistik.proses}
                icon="✎"
                color="text-blue-600"
              />

              <StatCard
                label="Selesai"
                value={statistik.selesai}
                icon="✓"
                color="text-emerald-600"
              />
            </div>

            <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white/75 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-800">
                    Pesanan Terbaru
                  </h2>

                  <p className="mt-1 text-[11px] text-slate-400">
                    Lima pesanan terakhir yang masuk.
                  </p>
                </div>

                <button
                  onClick={() => {
                    setMenuAktif('pesanan')
                    setSearch('')
                    setFilterStatus('Semua')
                  }}
                  className="text-[11px] font-semibold text-sky-700 hover:underline"
                >
                  Lihat semua →
                </button>
              </div>

              <TabelPesanan
                data={pesananTerbaru}
                tampilkanAksi
                onKelola={bukaKelola}
              />
            </section>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200/80 bg-white/75 p-4 shadow-sm">
                <p className="text-[11px] font-medium text-slate-500">
                  Total Pelanggan
                </p>

                <p className="mt-1 text-2xl font-bold text-slate-800">
                  {pelanggan.length}
                </p>

                <button
                  onClick={() => setMenuAktif('pelanggan')}
                  className="mt-2 text-[11px] font-semibold text-sky-700 hover:underline"
                >
                  Lihat data pelanggan →
                </button>
              </div>

              <div className="rounded-xl border border-slate-200/80 bg-white/75 p-4 shadow-sm">
                <p className="text-[11px] font-medium text-slate-500">
                  Antrean Aktif
                </p>

                <p className="mt-1 text-2xl font-bold text-amber-600">
                  {pesananAktif.length}
                </p>

                <button
                  onClick={() => setMenuAktif('antrian')}
                  className="mt-2 text-[11px] font-semibold text-sky-700 hover:underline"
                >
                  Buka antrean desain →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ANTRIAN DESAIN */}
        {menuAktif === 'antrian' && (
          <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white/75 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-4">
              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  Antrian Desain Aktif
                </h2>

                <p className="mt-1 text-[11px] text-slate-400">
                  Urutan dihitung berdasarkan waktu pesanan masuk. Pesanan selesai tidak masuk antrean.
                </p>
              </div>

              <span className="rounded-full bg-amber-50 px-3 py-1.5 text-[10px] font-bold text-amber-700">
                {pesananAktif.length} antrean
              </span>
            </div>

            <TabelPesanan
              data={pesananAktif}
              pakaiAntrean
              tampilkanAksi
              onKelola={bukaKelola}
            />
          </section>
        )}

        {/* KELOLA PESANAN */}
        {menuAktif === 'pesanan' && (
          <div className="space-y-3">
            <section className="rounded-xl border border-slate-200/80 bg-white/75 p-4 shadow-sm">
              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  Kelola Pesanan
                </h2>

                <p className="mt-1 text-[11px] text-slate-400">
                  Lihat pesanan, perbarui status pengerjaan, dan masukkan tautan preview desain.
                </p>
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_190px]">
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari kode tiket atau judul desain..."
                  className="min-w-0 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none transition focus:border-sky-400"
                />

                <select
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-sky-400"
                >
                  <option value="Semua">Semua Status</option>

                  {DAFTAR_STATUS.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            {pesananTersaring.length === 0 ? (
              <section className="rounded-xl border border-slate-200/80 bg-white/75">
                <Kosong teks="Tidak ada pesanan yang sesuai pencarian." />
              </section>
            ) : (
              pesananTersaring.map((order) => {
                const sedangEdit = Boolean(editingIds[order.id])
                const sedangSimpan = Boolean(savingIds[order.id])

                return (
                  <section
                    key={order.id}
                    className="rounded-xl border border-slate-200/80 bg-white/75 p-4 shadow-sm"
                  >
                    {/* Header kartu dan tombol Edit masing-masing */}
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

                      <div className="flex shrink-0 items-center gap-2">
                        {!sedangEdit ? (
                          <>
                            <StatusBadge status={order.status} />

                            <button
                              onClick={() => mulaiEdit(order)}
                              className="rounded-lg border border-sky-200 bg-white px-3 py-1.5 text-[10px] font-bold text-sky-700 transition hover:bg-sky-50"
                            >
                              ✎ Edit
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => batalEdit(order)}
                              disabled={sedangSimpan}
                              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-[10px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                            >
                              Batal
                            </button>

                            <button
                              onClick={() => simpanPesanan(order)}
                              disabled={sedangSimpan}
                              className="rounded-lg bg-sky-600 px-3 py-1.5 text-[10px] font-bold text-white transition hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-60"
                            >
                              {sedangSimpan ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                          </>
                        )}
                      </div>
                    </div>

                    {order.catatan && (
                      <div className="mt-3 rounded-lg bg-slate-50 p-3">
                        <p className="text-[10px] font-bold text-slate-500">
                          Brief / Catatan
                        </p>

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
                        Buka referensi pelanggan ↗
                      </a>
                    )}

                    {order.catatan_revisi && (
                      <div className="mt-3 rounded-lg border border-rose-100 bg-rose-50/70 p-3">
                        <p className="text-[10px] font-bold text-rose-600">
                          Catatan Revisi
                        </p>

                        <p className="mt-1 text-xs text-rose-700">
                          {order.catatan_revisi}
                        </p>
                      </div>
                    )}

                    {/* Kolom status dan preview */}
                    <div className="mt-4 grid gap-3 border-t border-slate-100 pt-4 md:grid-cols-2">
                      <div>
                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                          Status Pengerjaan
                        </label>

                        <select
                          disabled={!sedangEdit || sedangSimpan}
                          value={
                            statusInputs[order.id] ??
                            order.status ??
                            'Menunggu'
                          }
                          onChange={(e) =>
                            setStatusInputs((prev) => ({
                              ...prev,
                              [order.id]: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-sky-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                        >
                          {DAFTAR_STATUS.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-[11px] font-semibold text-slate-600">
                          Link Preview Desain
                        </label>

                        <input
                          type="url"
                          disabled={!sedangEdit || sedangSimpan}
                          value={
                            previewInputs[order.id] ??
                            order.link_preview ??
                            ''
                          }
                          onChange={(e) =>
                            setPreviewInputs((prev) => ({
                              ...prev,
                              [order.id]: e.target.value,
                            }))
                          }
                          placeholder="https://..."
                          className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-sky-400 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                        />
                      </div>
                    </div>

                    {order.link_preview && (
                      <a
                        href={order.link_preview}
                        target="_blank"
                        rel="noreferrer"
                        className="mt-2 inline-block text-[11px] font-semibold text-sky-700 hover:underline"
                      >
                        Lihat preview saat ini ↗
                      </a>
                    )}
                  </section>
                )
              })
            )}
          </div>
        )}

        {/* DATA PELANGGAN */}
        {menuAktif === 'pelanggan' && (
          <section className="overflow-hidden rounded-xl border border-slate-200/80 bg-white/75 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
              <div>
                <h2 className="text-sm font-bold text-slate-800">
                  Data Pelanggan
                </h2>

                <p className="mt-1 text-[11px] text-slate-400">
                  Daftar akun pelanggan yang terdaftar.
                </p>
              </div>

              <span className="rounded-full bg-sky-50 px-3 py-1.5 text-[10px] font-bold text-sky-700">
                {pelanggan.length} pelanggan
              </span>
            </div>

            <div className="border-t border-slate-100 px-4 py-3">
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Cari nama pelanggan..."
                className="w-full max-w-sm rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-xs outline-none focus:border-sky-400"
              />
            </div>

            <div className="w-full overflow-x-auto">
              <table className="w-full min-w-[600px] text-left text-xs">
                <thead className="border-y border-slate-200/80 bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">No.</th>
                    <th className="px-4 py-3 font-semibold">Nama Pelanggan</th>
                    <th className="px-4 py-3 font-semibold">Tanggal Bergabung</th>
                    <th className="px-4 py-3 font-semibold">Total Pesanan</th>
                    <th className="px-4 py-3 font-semibold">Akun</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {pelangganTersaring.length === 0 ? (
                    <tr>
                      <td colSpan="5">
                        <Kosong teks="Data pelanggan tidak ditemukan." />
                      </td>
                    </tr>
                  ) : (
                    pelangganTersaring.map((user, index) => (
                      <tr
                        key={user.id}
                        className="transition hover:bg-sky-50/40"
                      >
                        <td className="px-4 py-3 text-slate-400">
                          {index + 1}
                        </td>

                        <td className="px-4 py-3 font-semibold text-slate-700">
                          {user.nama || 'Pelanggan'}
                        </td>

                        <td className="px-4 py-3 text-slate-500">
                          {formatTanggal(user.created_at)}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {jumlahPesananPelanggan(user.id)} pesanan
                        </td>

                        <td className="px-4 py-3">
                          <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[10px] font-semibold text-emerald-700">
                            Pelanggan
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
