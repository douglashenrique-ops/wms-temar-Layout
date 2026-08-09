'use client'
import type { Analytics } from '@/types'

const ZONE_COLOR: Record<string, string> = {
  'ARMAZÉM':    '#ea580c',
  'PICKING':    '#1d4ed8',
  'DOCA':       '#b45309',
  'PARQUE':     '#15803d',
  'RETRABALHO': '#dc2626',
}

const NAV = [
  { icon: '📊', label: 'Visão Geral',      active: true  },
  { icon: '🗺',  label: 'Mapa do Armazém', active: false },
  { icon: '📦', label: 'Produtos',          active: false },
  { icon: '📍', label: 'Posições',          active: false },
  { icon: '🔄', label: 'Movimentações',     active: false },
  { icon: '📋', label: 'Inventário',        active: false },
  { icon: '⬆',  label: 'Importação',        active: false },
  { icon: '⬇',  label: 'Exportação',        active: false },
  { icon: '📈', label: 'Relatórios',        active: false },
]

export default function Sidebar({ analytics }: { analytics: Analytics | null }) {
  const a = analytics

  return (
    <div style={{ width: 220, background: '#0f172a', display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' }}>

      {/* Logo */}
      <div style={{ padding: '14px 16px 10px', borderBottom: '1px solid rgba(255,255,255,.07)', flexShrink: 0 }}>
        <div style={{ color: '#fff', fontWeight: 800, fontSize: '0.95rem', letterSpacing: '.01em' }}>WMS DIGITAL</div>
        <div style={{ color: '#475569', fontSize: '0.58rem', letterSpacing: '.06em', marginTop: 2 }}>WAREHOUSE MANAGEMENT SYSTEM</div>
      </div>

      {/* Navigation */}
      <nav style={{ padding: '8px 8px 4px', borderBottom: '1px solid rgba(255,255,255,.07)', flexShrink: 0 }}>
        {NAV.map(item => (
          <div key={item.label} style={{
            display: 'flex', alignItems: 'center', gap: 10, padding: '7px 10px',
            borderRadius: 7, marginBottom: 2, cursor: 'pointer',
            background: item.active ? 'rgba(59,130,246,.2)' : 'transparent',
            borderLeft: item.active ? '3px solid #3b82f6' : '3px solid transparent',
            transition: 'all .15s',
          }}>
            <span style={{ fontSize: '0.85rem', width: 18, textAlign: 'center' }}>{item.icon}</span>
            <span style={{ fontSize: '0.75rem', fontWeight: item.active ? 700 : 400, color: item.active ? '#93c5fd' : '#64748b' }}>
              {item.label}
            </span>
          </div>
        ))}
      </nav>

      {/* KPIs */}
      <div style={{ padding: '10px 10px', overflowY: 'auto', flex: 1 }}>
        <div style={sectionLabel}>Indicadores Gerais</div>

        {a ? (
          <>
            {[
              ['📦', '#dbeafe', 'Total de Posições',  a.totalPositions.toLocaleString('pt-BR'),            '#93c5fd'],
              ['✅', '#dcfce7', 'Posições Ocupadas',   a.occupied.toLocaleString('pt-BR'),                  '#86efac'],
              ['⬜', '#f1f5f9', 'Posições Livres',     a.free.toLocaleString('pt-BR'),                      '#cbd5e1'],
              ['📊', '#fef9c3', 'Ocupação',            a.occupancyPct + '%',                                '#fcd34d'],
              ['🏷', '#e0e7ff', 'Cap. Total',          a.totalCapacity.toLocaleString('pt-BR') + ' pal.',   '#a5b4fc'],
              ['📦', '#dcfce7', 'Armazenado',          a.storedPallets.toLocaleString('pt-BR') + ' pal.',   '#86efac'],
              ['🆓', '#f1f5f9', 'Disponível',          a.availablePallets.toLocaleString('pt-BR') + ' pal.','#cbd5e1'],
            ].map(([icon, bg, label, val, vc]) => (
              <div key={label as string} style={{ background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.06)', borderRadius: 8, padding: '8px 10px', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: bg as string, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', flexShrink: 0 }}>{icon}</div>
                <div>
                  <div style={{ fontSize: '0.95rem', fontWeight: 800, color: vc as string, lineHeight: 1.1 }}>{val}</div>
                  <div style={{ fontSize: '0.6rem', color: '#475569', marginTop: 1 }}>{label}</div>
                </div>
              </div>
            ))}

            <div style={{ ...sectionLabel, marginTop: 10 }}>Por Zona</div>
            {a.byZone.map(z => {
              const pct = z.total ? Math.round(z.occupied / z.total * 100) : 0
              const color = ZONE_COLOR[z.zone] || '#666'
              return (
                <div key={z.zone} style={{ background: color + '14', border: `1px solid ${color}28`, borderRadius: 7, padding: '7px 9px', marginBottom: 4 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                    <span style={{ fontSize: '0.69rem', fontWeight: 700, color }}>{z.zone}</span>
                    <span style={{ fontSize: '0.62rem', color: '#475569' }}>{z.occupied}/{z.total}</span>
                  </div>
                  <div style={{ height: 4, background: 'rgba(0,0,0,.2)', borderRadius: 2, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: pct + '%', background: color, borderRadius: 2 }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.58rem', color: '#475569', marginTop: 3 }}>
                    <span>{z.capacity.toLocaleString('pt-BR')} pal.</span>
                    <span>{pct}%</span>
                  </div>
                </div>
              )
            })}
          </>
        ) : (
          <div style={{ color: '#475569', fontSize: '0.72rem', textAlign: 'center', marginTop: 20 }}>
            Conectando ao banco...
          </div>
        )}
      </div>

      {/* Footer */}
      <div style={{ padding: '10px 14px', borderTop: '1px solid rgba(255,255,255,.06)', flexShrink: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
          <div style={{ width: 30, height: 30, borderRadius: '50%', background: '#1e40af', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.8rem' }}>D</div>
          <div>
            <div style={{ fontSize: '0.72rem', color: '#e2e8f0', fontWeight: 600 }}>Douglas Silva</div>
            <div style={{ fontSize: '0.6rem', color: '#475569' }}>Administrador</div>
          </div>
        </div>
      </div>
    </div>
  )
}

const sectionLabel: React.CSSProperties = {
  fontSize: '0.56rem', textTransform: 'uppercase', letterSpacing: '.1em',
  color: '#334155', margin: '6px 0 5px', fontWeight: 700,
}
