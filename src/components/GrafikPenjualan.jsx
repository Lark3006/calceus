import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { formatRupiah, formatSingkat } from '../lib/format'

function GrafikPenjualan({ data }) {
  return (
    <div
      role="img"
      aria-label="Grafik pendapatan per hari. Rinciannya ada pada tabel di bawah."
      className="h-64 w-full"
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid strokeDasharray="3 3" vertical={false} />
          <XAxis dataKey="hari" tick={{ fontSize: 12 }} interval="preserveStartEnd" />
          <YAxis tickFormatter={formatSingkat} width={56} tick={{ fontSize: 12 }} />
          <Tooltip formatter={(nilai) => [formatRupiah(nilai), 'Pendapatan']} />
          <Bar
            dataKey="pendapatan"
            fill="var(--color-primary, #356fa8)"
            radius={[4, 4, 0, 0]}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

export default GrafikPenjualan