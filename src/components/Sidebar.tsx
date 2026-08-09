'use client'
import type { Analytics } from '@/types'

const ZONE_COLOR: Record<string, string> = {
  'ARMAZÉM':    '#ea580c',
  'PICKING':    '#1d4ed8',
  'DOCA':       '#b45309',
  'PARQUE':     '#15803d',
  'RETRABALHO': '#dc2626',
}

export default function Sidebar({ analytics }: { analytics: Analytics | null }) {
  if (!analytics) return (
    <div style={{ width:220, background:'#0f172a', flexShrink:0 }} />
  )

  const a = analytics

  return (
    <div style={{ width:220, background:'#0f172a', display:'flex', flexDirection:'column', flexShrink:0, overflow:'hidden' }}>

      {/* KPIs */}
      <div style={{ padding:12, borderBottom:'1px solid rgba(255,255,255,.06)', overflowY:'auto', flex:1 }}>
        <div style={sectionLabel}>Indicadores Gerais</div>

        {[
          ['📦','#dbeafe','Total de Posições', a.totalPositions.toString(),'#93c5fd'],
          ['✅','#dcfce7','Posições Ocupadas', a.occupied.toString(),'#86efac'],
          ['⬜','#f1f5f9','Posições Livres',   a.free.toString(),'#cbd5e1'],
          ['🚫','#fee2e2','Bloqueadas',        a.blocked.toString(),'#fca5a5'],
          ['📊','#fef9c3','Ocupação %',        a.occupancyPct + '%','#fcd34d'],
          ['🏷','#e0e7ff','Cap. Total (pal.)', a.totalCapacity.toLocaleString('pt-BR'),'#a5b4fc'],
          ['📦','#dcfce7','Armazenado (pal.)', a.storedPallets.toLocaleString('pt-BR'),'#86efac'],
          ['🆓','#f1f5f9','Disponível (pal.)', a.availablePallets.toLocaleString('pt-BR'),'#cbd5e1'],
        ].map(([icon, bg, label, val, vc]) => (
          <div key={label as string} style={{ background:'rgba(255,255,255,.05)', border:'1px solid rgba(255,255,255,.07)', borderRadius:8, padding:'9px 11px', marginBottom:5, display:'flex', alignItems:'center', gap:9 }}>
            <div style={{ width:30, height:30, borderRadius:7, background: bg as string, display:'flex', alignItems:'center', justifyContent:'center', fontSize:'0.9rem', flexShrink:0 }}>{icon}</div>
            <div>
              <div style={{ fontSize:'1.1rem', fontWeight:800, color: vc as string, lineHeight:1.1 }}>{val}</div>
              <div style={{ fontSize:'0.62rem', color:'#64748b', marginTop:1 }}>{label}</div>
            </div>
          </div>
        ))}

        <div style={sectionLabel}>Por Zona</div>
        {a.byZone.map(z => {
          const pct = z.total ? Math.round(z.occupied / z.total * 100) : 0
          const color = ZONE_COLOR[z.zone] || '#666'
          return (
            <div key={z.zone} style={{ background: color + '18', border: `1px solid ${color}30`, borderRadius:7, padding:'8px 10px', marginBottom:4 }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:4 }}>
                <span style={{ fontSize:'0.71rem', fontWeight:700, color }}>{z.zone}</span>
                <span style={{ fontSize:'0.65rem', color:'#64748b' }}>{z.occupied}/{z.total}</span>
              </div>
              <div style={{ height:4, background:'rgba(0,0,0,.15)', borderRadius:2, overflow:'hidden' }}>
                <div style={{ height:'100%', width: pct + '%', background: color, borderRadius:2 }} />
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.6rem', color:'#475569', marginTop:3 }}>
                <span>{z.capacity.toLocaleString('pt-BR')} pal. cap.</span>
                <span>{pct}%</span>
              </div>
            </div>
          )
        })}

        {a.byType.length > 0 && (
          <>
            <div style={sectionLabel}>Por Tipo</div>
            {a.byType.map(t => (
              <div key={t.type} style={{ display:'flex', justifyContent:'space-between', padding:'5px 0', borderBottom:'1px solid rgba(255,255,255,.04)', fontSize:'0.72rem', color:'#94a3b8' }}>
                <span>{t.type}</span>
                <span style={{ color:'#e2e8f0', fontWeight:600 }}>{t.pallets.toLocaleString('pt-BR')} pal.</span>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  )
}

const sectionLabel: React.CSSProperties = {
  fontSize:'0.58rem', textTransform:'uppercase', letterSpacing:'.1em',
  color:'#475569', margin:'10px 0 6px', fontWeight:600,
}
