'use client'
import type { Analytics } from '@/types'

const PKG_COLORS = ['#3b82f6','#f59e0b','#10b981','#ef4444','#8b5cf6','#ec4899','#14b8a6','#f97316','#6366f1','#84cc16']
const TYPE_COLORS = ['#1d4ed8','#16a34a','#0891b2','#b45309','#dc2626','#7c3aed','#be185d','#d97706']

function DonutChart({ slices, total, label }: {
  slices: { name: string; value: number; color: string }[]
  total: number
  label: string
}) {
  const r = 38, cx = 50, cy = 50, sw = 14
  const circ = 2 * Math.PI * r
  let acc = 0

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', minWidth: 160 }}>
      <div style={{ fontSize: '0.65rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 4 }}>{label}</div>
      <div style={{ position: 'relative', width: 90, height: 90 }}>
        <svg viewBox="0 0 100 100" width={90} height={90}>
          <circle r={r} cx={cx} cy={cy} fill="none" stroke="#1e293b" strokeWidth={sw} />
          {slices.map((s, i) => {
            const pct = total > 0 ? s.value / total : 0
            const len = pct * circ
            const offset = circ * 0.25 - acc
            const el = (
              <circle
                key={i}
                r={r} cx={cx} cy={cy}
                fill="none"
                stroke={s.color}
                strokeWidth={sw}
                strokeDasharray={`${len} ${circ - len}`}
                strokeDashoffset={offset}
                style={{ transition: 'stroke-dasharray .4s' }}
              />
            )
            acc += len
            return el
          })}
        </svg>
        <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
          <div style={{ fontSize: '0.9rem', fontWeight: 800, color: '#e2e8f0' }}>{total.toLocaleString('pt-BR')}</div>
          <div style={{ fontSize: '0.52rem', color: '#64748b' }}>pal.</div>
        </div>
      </div>
      <div style={{ marginTop: 6, display: 'flex', flexDirection: 'column', gap: 2, width: '100%' }}>
        {slices.slice(0, 5).map((s, i) => (
          <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.62rem' }}>
            <span style={{ width: 8, height: 8, borderRadius: 2, background: s.color, flexShrink: 0 }} />
            <span style={{ color: '#94a3b8', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.name}</span>
            <span style={{ color: '#e2e8f0', fontWeight: 600 }}>{total > 0 ? Math.round(s.value / total * 100) : 0}%</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default function AnalyticsBar({ analytics }: { analytics: Analytics | null }) {
  if (!analytics) return null

  const a = analytics
  const pkgSlices = a.byPackaging.map((p, i) => ({ name: p.packaging, value: p.occupied, color: PKG_COLORS[i % PKG_COLORS.length] }))
  const typeSlices = a.byType.map((t, i) => ({ name: t.type, value: t.pallets, color: TYPE_COLORS[i % TYPE_COLORS.length] }))

  return (
    <div style={{ background: '#0f172a', borderTop: '1px solid rgba(255,255,255,.07)', display: 'flex', gap: 0, flexShrink: 0, height: 200, overflow: 'hidden' }}>

      {/* CAPACIDADE POR ZONA */}
      <div style={{ flex: 1, padding: '10px 14px', borderRight: '1px solid rgba(255,255,255,.07)', overflow: 'auto' }}>
        <div style={secLabel}>Capacidade por Zona</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.68rem' }}>
          <thead>
            <tr>
              {['Zona','Posições','Capacidade','Ocupado','Ocupação'].map(h => (
                <th key={h} style={{ textAlign: h === 'Zona' ? 'left' : 'right', padding: '2px 6px', color: '#475569', fontWeight: 600, fontSize: '0.6rem', textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,.06)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {a.byZone.map(z => {
              const pct = z.total ? Math.round(z.occupied / z.total * 100) : 0
              return (
                <tr key={z.zone}>
                  <td style={{ padding: '3px 6px', color: '#e2e8f0', fontWeight: 600 }}>{z.zone}</td>
                  <td style={{ padding: '3px 6px', textAlign: 'right', color: '#94a3b8' }}>{z.total.toLocaleString('pt-BR')}</td>
                  <td style={{ padding: '3px 6px', textAlign: 'right', color: '#94a3b8' }}>{z.capacity.toLocaleString('pt-BR')}</td>
                  <td style={{ padding: '3px 6px', textAlign: 'right', color: '#94a3b8' }}>{z.occupied.toLocaleString('pt-BR')}</td>
                  <td style={{ padding: '3px 6px', textAlign: 'right' }}>
                    <span style={{ color: pct >= 90 ? '#f87171' : pct >= 60 ? '#fbbf24' : '#4ade80', fontWeight: 700 }}>{pct}%</span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* DONUT — Embalagem */}
      <div style={{ padding: '10px 18px', borderRight: '1px solid rgba(255,255,255,.07)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
        <DonutChart
          slices={pkgSlices}
          total={a.byPackaging.reduce((s, p) => s + p.occupied, 0)}
          label="Ocupação por Embalagem"
        />
      </div>

      {/* DONUT — Tipo */}
      <div style={{ padding: '10px 18px', borderRight: '1px solid rgba(255,255,255,.07)', display: 'flex', alignItems: 'flex-start', justifyContent: 'center' }}>
        <DonutChart
          slices={typeSlices}
          total={a.storedPallets}
          label="Ocupação por Tipo"
        />
      </div>

      {/* TOP PRODUTOS */}
      <div style={{ flex: 1, padding: '10px 14px', overflow: 'auto' }}>
        <div style={secLabel}>Top Produtos</div>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.68rem' }}>
          <thead>
            <tr>
              {['Produto','SKU','Posições','Paletes','%'].map(h => (
                <th key={h} style={{ textAlign: h === 'Produto' ? 'left' : 'right', padding: '2px 6px', color: '#475569', fontWeight: 600, fontSize: '0.6rem', textTransform: 'uppercase', borderBottom: '1px solid rgba(255,255,255,.06)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {a.topProducts.slice(0, 7).map((p, i) => {
              const pct = a.storedPallets > 0 ? Math.round(p.pallets / a.storedPallets * 100) : 0
              return (
                <tr key={p.sku}>
                  <td style={{ padding: '3px 6px', color: '#e2e8f0', maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    <span style={{ display: 'inline-block', width: 14, textAlign: 'center', fontSize: '0.6rem', color: '#475569' }}>{i + 1}</span>{' '}{p.name}
                  </td>
                  <td style={{ padding: '3px 6px', textAlign: 'right', color: '#475569', fontFamily: 'monospace', fontSize: '0.62rem' }}>{p.sku}</td>
                  <td style={{ padding: '3px 6px', textAlign: 'right', color: '#94a3b8' }}>{p.positions}</td>
                  <td style={{ padding: '3px 6px', textAlign: 'right', color: '#94a3b8' }}>{p.pallets.toLocaleString('pt-BR')}</td>
                  <td style={{ padding: '3px 6px', textAlign: 'right', color: '#fbbf24', fontWeight: 700 }}>{pct}%</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

const secLabel: React.CSSProperties = {
  fontSize: '0.6rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '.06em',
  color: '#475569', marginBottom: 6,
}
