'use client'
import { useState } from 'react'
import type { Analytics } from '@/types'

interface Props {
  analytics: Analytics | null
  fZone: string; setFZone: (v: string) => void
  fStatus: string; setFStatus: (v: string) => void
  fPkg: string; setFPkg: (v: string) => void
  heatMode: boolean; toggleHeat: () => void
}

export default function FilterBar({ analytics, fZone, setFZone, fStatus, setFStatus, fPkg, setFPkg, heatMode, toggleHeat }: Props) {
  const [zoom, setZoom] = useState(100)

  const applyZoom = (factor: number) => {
    const next = Math.min(300, Math.max(30, Math.round(zoom * factor)))
    setZoom(next)
    const svg = document.getElementById('wms-svg') as unknown as SVGSVGElement | null
    if (!svg) return
    const w = parseFloat(svg.getAttribute('data-w') || '0')
    const h = parseFloat(svg.getAttribute('data-h') || '0')
    if (!w || !h) return
    svg.style.width  = (w * next / 100) + 'px'
    svg.style.height = (h * next / 100) + 'px'
  }

  const fitZoom = () => {
    const wrap = document.getElementById('map-scroll')
    const svg  = document.getElementById('wms-svg') as unknown as SVGSVGElement | null
    if (!wrap || !svg) return
    const w = parseFloat(svg.getAttribute('data-w') || '0')
    const h = parseFloat(svg.getAttribute('data-h') || '0')
    if (!w || !h) return
    const fx = (wrap.clientWidth  - 20) / w
    const fy = (wrap.clientHeight - 20) / h
    const s  = Math.min(fx, fy, 1)
    const pct = Math.round(s * 100)
    setZoom(pct)
    svg.style.width  = (w * s) + 'px'
    svg.style.height = (h * s) + 'px'
  }

  const zones = analytics?.byZone.map(z => z.zone) ?? []
  const pkgs  = analytics?.byPackaging.map(p => p.packaging) ?? []

  return (
    <div style={{ display:'flex', alignItems:'center', gap:8, padding:'7px 14px', background:'#fff', borderBottom:'1px solid #e2e8f0', flexShrink:0, flexWrap:'wrap' }}>

      {/* Zone filter */}
      <select value={fZone} onChange={e => setFZone(e.target.value)} style={sel}>
        <option value="">🗂 Zona: Todas</option>
        {zones.map(z => <option key={z} value={z}>{z}</option>)}
      </select>

      {/* Status filter */}
      <select value={fStatus} onChange={e => setFStatus(e.target.value)} style={sel}>
        <option value="">● Status: Todos</option>
        <option value="livre">● Livre</option>
        <option value="ocupado">● Ocupado</option>
        <option value="bloqueado">🚫 Bloqueado</option>
      </select>

      {/* Packaging filter */}
      <select value={fPkg} onChange={e => setFPkg(e.target.value)} style={sel}>
        <option value="">📦 Embalagem: Todas</option>
        {pkgs.map(p => <option key={p} value={p}>{p}</option>)}
      </select>

      <div style={{ width:1, height:22, background:'#e2e8f0', margin:'0 2px' }} />

      {/* Heat mode */}
      <button onClick={toggleHeat} style={{ ...mbtn, background: heatMode ? '#dbeafe' : undefined, color: heatMode ? '#1d4ed8' : undefined, borderColor: heatMode ? '#1d4ed8' : undefined }}>
        🌡 Mapa de Calor
      </button>

      {/* Zoom */}
      <div style={{ display:'flex', alignItems:'center', gap:2, background:'#f8fafc', border:'1px solid #e2e8f0', borderRadius:7, padding:'2px 4px', marginLeft:'auto' }}>
        <button onClick={() => applyZoom(1.25)} style={zbtn}>+</button>
        <span style={{ fontSize:'0.71rem', color:'#64748b', padding:'0 4px', minWidth:38, textAlign:'center' }}>{zoom}%</span>
        <button onClick={() => applyZoom(0.8)} style={zbtn}>−</button>
        <button onClick={fitZoom} style={zbtn} title="Ajustar">⊙</button>
      </div>
    </div>
  )
}

const sel: React.CSSProperties = {
  padding:'5px 9px', background:'#f8fafc', border:'1px solid #e2e8f0',
  borderRadius:7, fontSize:'0.75rem', color:'#475569', cursor:'pointer', outline:'none',
}
const mbtn: React.CSSProperties = {
  display:'flex', alignItems:'center', gap:5, padding:'5px 11px',
  borderRadius:7, border:'1px solid #e2e8f0', background:'#fff',
  cursor:'pointer', fontSize:'0.75rem', color:'#64748b', fontWeight:500,
}
const zbtn: React.CSSProperties = {
  width:26, height:26, border:'none', background:'transparent', cursor:'pointer',
  borderRadius:5, color:'#64748b', fontSize:'0.9rem', fontWeight:700,
  display:'flex', alignItems:'center', justifyContent:'center',
}
