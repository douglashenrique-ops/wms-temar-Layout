'use client'
import { useEffect, useRef, useState } from 'react'
import type { Position } from '@/types'

// ── Coordinate system (matches Excel extraction) ──
const R0=39, C0=24, SX=9.8, SY=9.8
const CW=27, CH=17

const SVG_W = (226 - C0) * SX + 80
const SVG_H = (156 - R0) * SY + 80

function px(col: number) { return (col - C0) * SX + 30 }
function py(row: number) { return (row - R0) * SY + 30 }

// ── Zone background regions ───────────────────────
const ZONES = [
  { key:'DOCA',      r1:39,r2:57,  c1:148,c2:225, color:'#b45309', label:'DOCA  —  TC01 a TC20',          bg:'rgba(180,83,9,.1)' },
  { key:'ARM-TOP',   r1:59,r2:88,  c1:55, c2:135, color:'#ea580c', label:'ARMAZÉM  PA108–114',              bg:'rgba(234,88,12,.07)' },
  { key:'ARM-MID',   r1:84,r2:135, c1:55, c2:147, color:'#ea580c', label:'ARMAZÉM  PA041–PA107',            bg:'rgba(234,88,12,.06)' },
  { key:'ARM-RIGHT', r1:119,r2:156,c1:147,c2:220, color:'#dc2626', label:'ARMAZÉM  PA001–PA040',            bg:'rgba(220,38,38,.07)' },
  { key:'PICKING',   r1:60,r2:104, c1:130,c2:222, color:'#1d4ed8', label:'PICKING  —  PK001 a PK241',      bg:'rgba(29,78,216,.07)' },
  { key:'PARQUE',    r1:38,r2:58,  c1:24, c2:54,  color:'#15803d', label:'PARQUE\nVASILHAMES',              bg:'rgba(21,128,61,.1)' },
]

// ── Cell color by status ──────────────────────────
function cellColor(p: Position, heatMode: boolean): { fill: string; stroke: string; txt: string } {
  if (heatMode && p.capacity > 0) {
    const pct = p.qty / p.capacity
    if (pct >= 0.9) return { fill:'#fee2e2', stroke:'#dc2626', txt:'#991b1b' }
    if (pct >= 0.5) return { fill:'#fef9c3', stroke:'#d97706', txt:'#92400e' }
    if (pct > 0)    return { fill:'#dcfce7', stroke:'#16a34a', txt:'#14532d' }
    return { fill:'#f8fafc', stroke:'#94a3b8', txt:'#94a3b8' }
  }
  if (p.status === 'bloqueado') return { fill:'#fecaca', stroke:'#dc2626', txt:'#991b1b' }
  if (p.status === 'ocupado') {
    const zc: Record<string,string> = { 'ARMAZÉM':'#ea580c','PICKING':'#1d4ed8','DOCA':'#b45309','PARQUE':'#15803d','RETRABALHO':'#dc2626' }
    const c = zc[p.zone] || '#16a34a'
    return { fill: c + '18', stroke: c, txt: c }
  }
  return { fill:'#f8fafc', stroke:'#e2e8f0', txt:'#94a3b8' }
}

interface Props {
  positions: Position[]
  heatMode:  boolean
  selected:  Position | null
  onSelect:  (p: Position) => void
  onDrop:    (from: string, to: string) => void
}

export default function WarehouseMap({ positions, heatMode, selected, onSelect, onDrop }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)
  const [dragging, setDragging] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState<string | null>(null)

  // Fit on first render
  useEffect(() => {
    if (!svgRef.current) return
    const wrap = document.getElementById('map-scroll')
    if (!wrap) return
    const fx = (wrap.clientWidth  - 20) / SVG_W
    const fy = (wrap.clientHeight - 20) / SVG_H
    const s  = Math.min(fx, fy, 1)
    svgRef.current.style.width  = (SVG_W * s) + 'px'
    svgRef.current.style.height = (SVG_H * s) + 'px'
  }, [])

  const posMap = new Map(positions.map(p => [p.code, p]))

  return (
    <div id="map-scroll" style={{ flex:1, overflow:'auto', background:'#e8edf5', position:'relative' }}>
      <svg
        id="wms-svg"
        ref={svgRef}
        data-w={SVG_W}
        data-h={SVG_H}
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        style={{ display:'block', minWidth:'100%', minHeight:'100%' }}
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Background */}
        <rect x={0} y={0} width={SVG_W} height={SVG_H} fill="#f8fafc" />

        {/* Danger stripe border */}
        {Array.from({ length: Math.ceil(SVG_W / 8) }, (_, i) => (
          <rect key={`tb${i}`} x={i*8} y={0} width={8} height={12} fill={i%2 ? '#fff' : '#dc2626'} />
        ))}
        {Array.from({ length: Math.ceil(SVG_W / 8) }, (_, i) => (
          <rect key={`bb${i}`} x={i*8} y={SVG_H-12} width={8} height={12} fill={i%2 ? '#fff' : '#dc2626'} />
        ))}
        {Array.from({ length: Math.ceil(SVG_H / 8) }, (_, i) => (
          <rect key={`lb${i}`} x={0} y={i*8} width={12} height={8} fill={i%2 ? '#fff' : '#dc2626'} />
        ))}
        {Array.from({ length: Math.ceil(SVG_H / 8) }, (_, i) => (
          <rect key={`rb${i}`} x={SVG_W-12} y={i*8} width={12} height={8} fill={i%2 ? '#fff' : '#dc2626'} />
        ))}

        {/* Zone backgrounds */}
        {ZONES.map(z => {
          const x = px(z.c1), y = py(z.r1)
          const w = px(z.c2) - x, h = py(z.r2) - y
          return (
            <g key={z.key}>
              <rect x={x} y={y} width={w} height={h} rx={6} fill={z.bg} stroke={z.color} strokeWidth={1.5} strokeOpacity={0.5} />
              {z.label.split('\n').map((line, i) => (
                <text key={i} x={x+6} y={y+12+i*10} fontSize={8} fontWeight={700} fill={z.color} fillOpacity={0.8} fontFamily="Segoe UI,sans-serif">
                  {line}
                </text>
              ))}
            </g>
          )
        })}

        {/* Position cells */}
        {positions.map(p => {
          const cx = px(p.col) - CW/2
          const cy = py(p.row) - CH/2
          const c  = cellColor(p, heatMode)
          const isSel = selected?.id === p.id
          const isDrag = dragging === p.code
          const isDragOver = dragOver === p.code
          const hasProduct = p.status === 'ocupado'
          const fs = p.code.length > 5 ? 4.5 : 5.2

          return (
            <g
              key={p.id}
              className="wpos-cell"
              style={{ cursor:'pointer', opacity: isDrag ? 0.3 : 1 }}
              onClick={() => onSelect(p)}
              {...({draggable: hasProduct} as any)}
              onDragStart={e => {
                if (!hasProduct) { e.preventDefault(); return }
                e.dataTransfer.setData('text/plain', p.code)
                setDragging(p.code)
              }}
              onDragEnd={() => setDragging(null)}
              onDragOver={e => { e.preventDefault(); setDragOver(p.code) }}
              onDragLeave={() => setDragOver(null)}
              onDrop={e => {
                e.preventDefault()
                const from = e.dataTransfer.getData('text/plain')
                setDragOver(null)
                if (from && from !== p.code) onDrop(from, p.code)
              }}
            >
              <rect
                x={cx} y={cy} width={CW} height={CH} rx={3}
                fill={c.fill}
                stroke={isSel ? '#1e40af' : isDragOver ? '#7c3aed' : c.stroke}
                strokeWidth={isSel ? 2.5 : isDragOver ? 2.5 : hasProduct ? 1.8 : 1}
                filter={isSel ? 'drop-shadow(0 0 3px #1e40af88)' : undefined}
              />
              <text
                x={cx + CW/2} y={cy + CH/2 + 2}
                textAnchor="middle"
                fontSize={fs}
                fontWeight={hasProduct ? 700 : 400}
                fill={c.txt}
                fontFamily="Segoe UI,monospace"
                style={{ pointerEvents:'none' }}
              >
                {p.code}
              </text>
              {hasProduct && p.product && (
                <title>{p.code} — {p.product.name} | {p.qty}/{p.capacity} pal. | {p.zone}</title>
              )}
              {!hasProduct && (
                <title>{p.code} | {p.zone} | Cap: {p.capacity} pal. | LIVRE</title>
              )}
            </g>
          )
        })}
      </svg>
    </div>
  )
}
