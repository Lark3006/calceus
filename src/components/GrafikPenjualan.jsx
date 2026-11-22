import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { formatRupiah, formatSingkat } from '../lib/format'

function IsiTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null
  const baris = payload[0].payload
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-navy">{label}</p>
      <p className="mt-1 text-ink">{formatRupiah(baris.pendapatan)}</p>
      <p className="text-muted">{`${baris.transaksi} transaksi`}</p>
    </div>
  )
}

const WARNA = 'var(--color-primary, #356fa8)'

// jenis 'batang' untuk rentang pendek, 'garis' untuk rentang panjang (lebih dari sebulan).
// sorotTerakhir: batang terakhir (hari ini) berwarna penuh, batang lain lebih pudar.
function GrafikPenjualan({
  data,
  jenis = 'batang',
  sorotTerakhir = false,
  keterangan = 'Rinciannya ada pada tabel di bawah.',
}) {
  const terakhir = data.length - 1
  const sumbu = (
    <>
      <CartesianGrid strokeDasharray="3 3" vertical={false} />
      <XAxis dataKey="hari" tick={{ fontSize: 12 }} interval="preserveStartEnd" minTickGap={16} />
      <YAxis tickFormatter={formatSingkat} width={56} tick={{ fontSize: 12 }} />
      <Tooltip content={<IsiTooltip />} cursor={{ fill: 'rgb(53 111 168 / 0.08)' }} />
    </>
  )

  return (
    <div role="img" aria-label={`Grafik pendapatan per hari. ${keterangan}`} className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        {jenis === 'garis' ? (
          <LineChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            {sumbu}
            <Line
              type="monotone"
              dataKey="pendapatan"
              stroke={WARNA}
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        ) : (
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            {sumbu}
            <Bar dataKey="pendapatan" radius={[6, 6, 0, 0]} isAnimationActive={false}>
              {data.map((baris, i) => (
                <Cell key={baris.hari} fill={WARNA} fillOpacity={sorotTerakhir && i !== terakhir ? 0.35 : 1} />
              ))}
            </Bar>
          </BarChart>
        )}
      </ResponsiveContainer>
    </div>
  )
}

export default GrafikPenjualan