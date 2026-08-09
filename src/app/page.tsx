'use client'

import { useState, useEffect, useCallback, useRef } from 'react'
import type { Position, Analytics } from '@/types'
import Sidebar from '@/components/Sidebar'
import FilterBar from '@/components/FilterBar'
import WarehouseMap from '@/components/WarehouseMap'
import DetailPanel from '@/components/DetailPanel'
import ImportModal from '@/components/ImportModal'
import AnalyticsBar from '@/components/AnalyticsBar'

export default function Home() {
  const [positions, setPositions]   = useState<Position[]>([])
  const [analytics, setAnalytics]   = useState<Analytics | null>(null)
  const [selected,  setSelected]    = useState<Position | null>(null)
  const [loading,   setLoading]     = useState(true)
  const [seeded,    setSeeded]      = useState(false)
  const [showImport, setShowImport] = useState(false)

  // Filters
  const [fZone,     setFZone]       = useState('')
  const [fStatus,   setFStatus]     = useState('')
  const [fPkg,      setFPkg]        = useState('')
  const [fSearch,   setFSearch]     = useState('')
  const [heatMode,  setHeatMode]    = useState(false)

  const toastRef = useRef<HTMLDivElement>(null)

  const toast = useCallback((msg: string, type: 'ok' | 'err' | '' = '') => {
    const el = toastRef.current
    if (!el) return
    el.textContent = msg
    el.className = `toast show ${type}`
    setTimeout(() => { if (el) el.className = 'toast' }, 2800)
  }, [])

  const loadPositions = useCallback(async () => {
    const params = new URLSearchParams()
    if (fZone)   params.set('zone', fZone)
    if (fStatus) params.set('status', fStatus)
    if (fPkg)    params.set('packaging', fPkg)
    if (fSearch) params.set('search', fSearch)
    const res  = await fetch(`/api/positions?${params}`)
    const data = await res.json()
    setPositions(data)
  }, [fZone, fStatus, fPkg, fSearch])

  const loadAnalytics = useCallback(async () => {
    const res  = await fetch('/api/analytics')
    const data = await res.json()
    setAnalytics(data)
  }, [])

  // Seed on first load
  useEffect(() => {
    if (seeded) return
    fetch('/api/seed', { method: 'POST' })
      .then(() => { setSeeded(true) })
      .catch(() => setSeeded(true))
  }, [seeded])

  useEffect(() => {
    if (!seeded) return
    setLoading(true)
    Promise.all([loadPositions(), loadAnalytics()])
      .finally(() => setLoading(false))
  }, [seeded, loadPositions, loadAnalytics])

  const refresh = useCallback(async () => {
    await Promise.all([loadPositions(), loadAnalytics()])
    // Re-select if panel is open
    if (selected) {
      const updated = positions.find(p => p.id === selected.id)
      if (updated) setSelected(updated)
    }
  }, [loadPositions, loadAnalytics, selected, positions])

  const handleSave = useCallback(async (posId: string, data: Partial<Position>) => {
    try {
      const res = await fetch(`/api/positions/${posId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      })
      if (!res.ok) throw new Error('Erro ao salvar')
      toast('Salvo com sucesso!', 'ok')
      await refresh()
    } catch {
      toast('Erro ao salvar posição', 'err')
    }
  }, [toast, refresh])

  const handleDrop = useCallback(async (fromCode: string, toCode: string) => {
    if (fromCode === toCode) return
    const from = positions.find(p => p.code === fromCode)
    const to   = positions.find(p => p.code === toCode)
    if (!from || !to || !from.productId) return

    try {
      // Move product to destination
      await fetch(`/api/positions/${to.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: from.productId,
          qty:       from.qty,
          fromCode:  fromCode,
          toCode:    toCode,
        }),
      })
      // Clear source
      await fetch(`/api/positions/${from.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ productId: null, qty: 0 }),
      })
      toast(`${fromCode} → ${toCode} transferido!`, 'ok')
      await refresh()
    } catch {
      toast('Erro na transferência', 'err')
    }
  }, [positions, toast, refresh])

  const handleDelete = useCallback(async (posId: string) => {
    if (!confirm('Excluir esta posição definitivamente?')) return
    await fetch(`/api/positions/${posId}`, { method: 'DELETE' })
    setSelected(null)
    toast('Posição excluída', 'ok')
    await refresh()
  }, [toast, refresh])

  const handleExport = useCallback(() => {
    const header = 'ENDEREÇO,ZONA,EMBALAGEM,CAPACIDADE,PRODUTO,SKU,TIPO,QTDE,STATUS'
    const rows = positions.map(p =>
      [p.code, p.zone, p.packaging, p.capacity,
       p.product?.name ?? '', p.product?.sku ?? '',
       p.product?.type ?? '', p.qty, p.status].join(',')
    )
    const blob = new Blob([header + '\n' + rows.join('\n')], { type: 'text/csv;charset=utf-8;' })
    const url  = URL.createObjectURL(blob)
    const a    = document.createElement('a')
    a.href = url; a.download = `WMS_TEMAR_${new Date().toISOString().slice(0,10)}.csv`
    a.click(); URL.revokeObjectURL(url)
    toast('CSV exportado!', 'ok')
  }, [positions, toast])

  if (!seeded || loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-slate-900">
        <div className="text-center text-white">
          <div className="text-3xl mb-4 animate-spin">⚙</div>
          <p className="text-slate-400">Carregando armazém...</p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ display:'flex', flexDirection:'column', height:'100vh', overflow:'hidden' }}>

      {/* HEADER */}
      <header style={{
        display:'flex', alignItems:'center', gap:12, padding:'0 20px',
        height:54, background:'#1e3a8a', flexShrink:0,
        boxShadow:'0 2px 8px rgba(0,0,0,.3)', zIndex:10,
      }}>
        <div>
          <div style={{color:'#fff',fontWeight:800,fontSize:'1rem',lineHeight:1.1}}>WMS DIGITAL</div>
          <div style={{color:'#93c5fd',fontSize:'0.6rem',letterSpacing:'.05em'}}>ARMAZÉM TEMAR — SISTEMA DE GESTÃO</div>
        </div>
        <div style={{width:1,height:28,background:'rgba(255,255,255,.2)',margin:'0 8px'}} />

        {/* Search */}
        <div style={{flex:1,maxWidth:360,position:'relative'}}>
          <span style={{position:'absolute',left:10,top:'50%',transform:'translateY(-50%)',color:'rgba(255,255,255,.5)',fontSize:12}}>🔍</span>
          <input
            style={{width:'100%',padding:'7px 12px 7px 30px',background:'rgba(255,255,255,.12)',border:'1px solid rgba(255,255,255,.2)',borderRadius:8,color:'#fff',fontSize:'0.8rem',outline:'none'}}
            placeholder="Buscar endereço, produto, SKU..."
            value={fSearch}
            onChange={e => setFSearch(e.target.value)}
          />
        </div>

        <div style={{marginLeft:'auto',display:'flex',gap:8}}>
          <button onClick={() => setShowImport(true)} style={hdrBtn}>⬆ Importar</button>
          <button onClick={handleExport} style={hdrBtn}>⬇ Exportar</button>
          <div style={{width:1,height:28,background:'rgba(255,255,255,.2)'}} />
          <div style={{textAlign:'right'}}>
            <div style={{color:'#fff',fontSize:'0.78rem',fontWeight:600}}>Douglas</div>
            <div style={{color:'#93c5fd',fontSize:'0.62rem'}}>Administrador</div>
          </div>
        </div>
      </header>

      {/* BODY */}
      <div style={{ display:'flex', flex:1, overflow:'hidden' }}>

        {/* SIDEBAR */}
        <Sidebar analytics={analytics} />

        {/* MAIN */}
        <div style={{ display:'flex', flexDirection:'column', flex:1, overflow:'hidden' }}>

          {/* FILTER BAR */}
          <FilterBar
            analytics={analytics}
            fZone={fZone}   setFZone={setFZone}
            fStatus={fStatus} setFStatus={setFStatus}
            fPkg={fPkg}     setFPkg={setFPkg}
            heatMode={heatMode} toggleHeat={() => setHeatMode(h => !h)}
          />

          {/* MAP + PANEL */}
          <div style={{ display:'flex', flex:1, overflow:'hidden' }}>
            <WarehouseMap
              positions={positions}
              heatMode={heatMode}
              selected={selected}
              onSelect={setSelected}
              onDrop={handleDrop}
            />

            {selected && (
              <DetailPanel
                position={selected}
                onClose={() => setSelected(null)}
                onSave={handleSave}
                onDelete={handleDelete}
                toast={toast}
              />
            )}
          </div>

          {/* LEGEND */}
          <div style={{ display:'flex', alignItems:'center', gap:12, padding:'4px 16px', background:'#f8fafc', borderTop:'1px solid #e2e8f0', fontSize:'0.68rem', flexShrink:0 }}>
            <strong style={{color:'#64748b',marginRight:4}}>Status:</strong>
            {[['#16a34a','#dcfce7','Livre'],['#d97706','#fef9c3','Parc. Ocupado'],['#dc2626','#fee2e2','Lotado'],['#dc2626','#fecaca','Bloqueado']].map(([stroke,fill,lbl]) => (
              <span key={lbl} style={{display:'flex',alignItems:'center',gap:4}}>
                <span style={{width:10,height:10,borderRadius:2,background:fill,border:`1.5px solid ${stroke}`,display:'inline-block'}} />
                <span style={{color:stroke}}>{lbl}</span>
              </span>
            ))}
            <span style={{marginLeft:'auto',color:'#94a3b8'}}>Arraste para transferir · Clique para editar</span>
          </div>

          {/* ANALYTICS BAR */}
          <AnalyticsBar analytics={analytics} />
        </div>
      </div>

      <div ref={toastRef} className="toast" />
      {showImport && <ImportModal onClose={() => setShowImport(false)} onDone={refresh} toast={toast} />}
    </div>
  )
}

const hdrBtn: React.CSSProperties = {
  display:'flex',alignItems:'center',gap:6,padding:'7px 14px',borderRadius:7,
  border:'1px solid rgba(255,255,255,.2)',background:'rgba(255,255,255,.1)',
  color:'#fff',cursor:'pointer',fontSize:'0.78rem',fontWeight:600,whiteSpace:'nowrap',
}
