'use client'
import { useState, useEffect } from 'react'
import type { Position, Product } from '@/types'

interface Props {
  position: Position
  onClose:  () => void
  onSave:   (id: string, data: Partial<Position>) => Promise<void>
  onDelete: (id: string) => Promise<void>
  toast:    (msg: string, type?: 'ok' | 'err' | '') => void
}

export default function DetailPanel({ position: pos, onClose, onSave, onDelete, toast }: Props) {
  const [products, setProducts] = useState<Product[]>([])
  const [prodSearch, setProdSearch] = useState(pos.product?.name ?? '')
  const [selectedProd, setSelectedProd] = useState<Product | null>(pos.product ?? null)
  const [qty,       setQty]       = useState(pos.qty)
  const [capacity,  setCapacity]  = useState(pos.capacity)
  const [status,    setStatus]    = useState(pos.status)
  const [obs,       setObs]       = useState(pos.obs ?? '')
  const [packaging, setPackaging] = useState(pos.packaging)
  const [newSku,    setNewSku]    = useState('')
  const [newName,   setNewName]   = useState('')
  const [newType,   setNewType]   = useState('CERVEJA')
  const [showNew,   setShowNew]   = useState(false)
  const [saving,    setSaving]    = useState(false)
  const [tab,       setTab]       = useState<'edit'|'history'>('edit')
  const [movements, setMovements] = useState<{id:string;action:string;product?:{name:string};qty?:number|null;createdAt:string;user:string}[]>([])

  useEffect(() => {
    fetch('/api/products').then(r => r.json()).then(setProducts)
  }, [])

  useEffect(() => {
    if (tab === 'history') {
      fetch(`/api/movements?positionId=${pos.id}&take=20`).then(r => r.json()).then(setMovements)
    }
  }, [tab, pos.id])

  const filteredProds = products.filter(p =>
    p.name.toLowerCase().includes(prodSearch.toLowerCase()) ||
    p.sku.toLowerCase().includes(prodSearch.toLowerCase())
  ).slice(0, 8)

  const pct = capacity > 0 ? Math.min(100, Math.round(qty / capacity * 100)) : 0
  const barColor = pct >= 90 ? '#dc2626' : pct >= 50 ? '#d97706' : '#16a34a'

  const handleSave = async () => {
    setSaving(true)
    try {
      // Create new product if needed
      let productId: string | null = selectedProd?.id ?? null
      if (showNew && newSku && newName) {
        const res  = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sku: newSku, name: newName, packaging, type: newType }),
        })
        const prod = await res.json()
        productId = prod.id
      }
      await onSave(pos.id, { productId, qty, capacity, status, obs, packaging })
    } finally {
      setSaving(false)
    }
  }

  const handleClear = async () => {
    if (!confirm('Remover produto desta posição?')) return
    setSaving(true)
    try {
      await onSave(pos.id, { productId: null, qty: 0, status: 'livre' })
      setSelectedProd(null); setProdSearch(''); setQty(0)
    } finally { setSaving(false) }
  }

  const zoneColor: Record<string,string> = { 'ARMAZÉM':'#ea580c','PICKING':'#1d4ed8','DOCA':'#b45309','PARQUE':'#15803d','RETRABALHO':'#dc2626' }
  const zc = zoneColor[pos.zone] || '#666'

  return (
    <div style={{ width:300, background:'#fff', borderLeft:'1px solid #e2e8f0', display:'flex', flexDirection:'column', flexShrink:0 }}>

      {/* Header */}
      <div style={{ padding:'12px 14px', borderBottom:'1px solid #e2e8f0', display:'flex', alignItems:'center', justifyContent:'space-between', flexShrink:0 }}>
        <div>
          <div style={{ fontSize:'1rem', fontWeight:800, color:'#1e293b' }}>{pos.code}</div>
          <div style={{ fontSize:'0.65rem', color: zc, fontWeight:600, marginTop:1 }}>{pos.zone}</div>
        </div>
        <div style={{ display:'flex', alignItems:'center', gap:6 }}>
          <span style={{ padding:'3px 9px', borderRadius:20, fontSize:'0.68rem', fontWeight:700, background: pos.status==='ocupado'?'#fee2e2':pos.status==='bloqueado'?'#fecaca':'#dcfce7', color: pos.status==='ocupado'?'#dc2626':pos.status==='bloqueado'?'#b91c1c':'#16a34a' }}>
            {pos.status.toUpperCase()}
          </span>
          <button onClick={onClose} style={{ width:28,height:28,border:'none',background:'#f1f5f9',borderRadius:6,cursor:'pointer',fontSize:'0.9rem',color:'#64748b' }}>✕</button>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display:'flex', borderBottom:'1px solid #e2e8f0' }}>
        {(['edit','history'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ flex:1,padding:'8px 0',border:'none',background:'transparent',cursor:'pointer',fontSize:'0.75rem',fontWeight:tab===t?700:400,color:tab===t?'#1e40af':'#64748b',borderBottom:tab===t?'2px solid #1e40af':'2px solid transparent' }}>
            {t === 'edit' ? '✏️ Editar' : '📋 Histórico'}
          </button>
        ))}
      </div>

      <div style={{ flex:1, overflowY:'auto', padding:'12px 14px' }}>
        {tab === 'edit' ? (
          <>
            {/* Capacity bar */}
            <div style={{ marginBottom:12 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.72rem', color:'#64748b', marginBottom:4 }}>
                <span>Ocupação</span>
                <span style={{ color: barColor, fontWeight:700 }}>{qty}/{capacity} pal. ({pct}%)</span>
              </div>
              <div style={{ height:8,background:'#e2e8f0',borderRadius:4,overflow:'hidden' }}>
                <div style={{ height:'100%',width:pct+'%',background:barColor,borderRadius:4,transition:'.3s' }} />
              </div>
            </div>

            {/* Product search */}
            <div style={field}>
              <label style={lbl}>Produto</label>
              <input value={prodSearch} onChange={e => { setProdSearch(e.target.value); setSelectedProd(null) }} placeholder="Buscar produto..." style={inp} />
              {prodSearch && !selectedProd && filteredProds.length > 0 && (
                <div style={{ border:'1px solid #e2e8f0',borderRadius:6,maxHeight:140,overflowY:'auto',background:'#fff',boxShadow:'0 4px 12px rgba(0,0,0,.1)' }}>
                  {filteredProds.map(pr => (
                    <div key={pr.id} onClick={() => { setSelectedProd(pr); setProdSearch(pr.name) }} style={{ padding:'7px 10px',cursor:'pointer',fontSize:'0.77rem',borderBottom:'1px solid #f1f5f9' }}
                      onMouseOver={e => (e.currentTarget.style.background='#f1f5f9')}
                      onMouseOut={e  => (e.currentTarget.style.background='')}>
                      <strong>{pr.name}</strong>
                      <span style={{ color:'#94a3b8',marginLeft:6,fontSize:'0.65rem' }}>{pr.sku}</span>
                    </div>
                  ))}
                </div>
              )}
              {selectedProd && (
                <div style={{ marginTop:4,padding:'6px 9px',background:'#dbeafe',borderRadius:6,fontSize:'0.75rem',color:'#1d4ed8',display:'flex',justifyContent:'space-between',alignItems:'center' }}>
                  <span>✓ {selectedProd.name} <span style={{opacity:.6}}>({selectedProd.sku})</span></span>
                  <button onClick={() => { setSelectedProd(null); setProdSearch('') }} style={{ border:'none',background:'transparent',cursor:'pointer',color:'#1d4ed8',fontSize:'0.85rem' }}>✕</button>
                </div>
              )}
            </div>

            {/* New product toggle */}
            <button onClick={() => setShowNew(v => !v)} style={{ width:'100%',padding:'5px',border:'1px dashed #e2e8f0',borderRadius:6,background:'transparent',color:'#64748b',fontSize:'0.73rem',cursor:'pointer',marginBottom:8 }}>
              {showNew ? '▲ Fechar' : '+ Cadastrar novo produto'}
            </button>
            {showNew && (
              <div style={{ background:'#f8fafc',borderRadius:8,padding:'10px',marginBottom:8 }}>
                <div style={field}><label style={lbl}>SKU</label><input value={newSku} onChange={e=>setNewSku(e.target.value)} style={inp} placeholder="SKOL350" /></div>
                <div style={field}><label style={lbl}>Nome</label><input value={newName} onChange={e=>setNewName(e.target.value)} style={inp} placeholder="SKOL 350ml" /></div>
                <div style={field}>
                  <label style={lbl}>Tipo</label>
                  <select value={newType} onChange={e=>setNewType(e.target.value)} style={inp}>
                    {['CERVEJA','REFRIGERANTE','ÁGUA','SUCO','ENERGÉTICO','CHOPP','VASILHAME','OUTROS'].map(t=><option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* Qty & Capacity */}
            <div style={{ display:'flex',gap:8,marginBottom:8 }}>
              <div style={{ ...field,flex:1 }}><label style={lbl}>Qtde (pal.)</label><input type="number" min={0} max={capacity} value={qty} onChange={e=>setQty(Number(e.target.value))} style={inp} /></div>
              <div style={{ ...field,flex:1 }}><label style={lbl}>Capacidade</label><input type="number" min={0} value={capacity} onChange={e=>setCapacity(Number(e.target.value))} style={inp} /></div>
            </div>

            {/* Status */}
            <div style={field}>
              <label style={lbl}>Status</label>
              <select value={status} onChange={e=>setStatus(e.target.value as Position['status'])} style={inp}>
                <option value="livre">Livre</option>
                <option value="ocupado">Ocupado</option>
                <option value="bloqueado">Bloqueado</option>
              </select>
            </div>

            {/* Packaging */}
            <div style={field}>
              <label style={lbl}>Embalagem</label>
              <select value={packaging} onChange={e=>setPackaging(e.target.value)} style={inp}>
                {['PET','LATA','LN','HGA','VASILHAME','CHOPP','PET-ESP','LN-ESP','LATA-ESP','SEM ESP'].map(pk=><option key={pk}>{pk}</option>)}
              </select>
            </div>

            {/* Obs */}
            <div style={field}>
              <label style={lbl}>Observação</label>
              <textarea value={obs} onChange={e=>setObs(e.target.value)} style={{ ...inp,height:52,resize:'vertical' }} />
            </div>

            {/* Actions */}
            <div style={{ display:'flex',flexDirection:'column',gap:6,paddingTop:8,borderTop:'1px solid #e2e8f0' }}>
              <button onClick={handleSave} disabled={saving} style={{ ...btn, background:'#1e40af',color:'#fff' }}>
                {saving ? '...' : '✓ Salvar Alocação'}
              </button>
              {pos.status === 'ocupado' && (
                <button onClick={handleClear} style={{ ...btn, background:'#fee2e2',color:'#dc2626',border:'1px solid #fecaca' }}>
                  🗑 Limpar Posição
                </button>
              )}
              <button onClick={() => onDelete(pos.id)} style={{ ...btn, background:'#f8fafc',color:'#94a3b8',border:'1px solid #e2e8f0' }}>
                🗑 Excluir Posição
              </button>
            </div>
          </>
        ) : (
          /* History tab */
          movements.length === 0 ? (
            <div style={{ textAlign:'center',color:'#94a3b8',fontSize:'0.8rem',marginTop:20 }}>Sem histórico ainda.</div>
          ) : (
            movements.map(m => (
              <div key={m.id} style={{ borderBottom:'1px solid #f1f5f9',paddingBottom:8,marginBottom:8 }}>
                <div style={{ display:'flex',justifyContent:'space-between',alignItems:'center' }}>
                  <span style={{ fontSize:'0.73rem',fontWeight:700,color:'#1e293b' }}>{m.action}</span>
                  <span style={{ fontSize:'0.65rem',color:'#94a3b8' }}>{new Date(m.createdAt).toLocaleString('pt-BR')}</span>
                </div>
                {m.product && <div style={{ fontSize:'0.7rem',color:'#64748b',marginTop:2 }}>{m.product.name} {m.qty ? `— ${m.qty} pal.` : ''}</div>}
                <div style={{ fontSize:'0.65rem',color:'#94a3b8' }}>por {m.user}</div>
              </div>
            ))
          )
        )}
      </div>
    </div>
  )
}

const field: React.CSSProperties = { marginBottom:8 }
const lbl: React.CSSProperties = { display:'block',fontSize:'0.68rem',color:'#64748b',marginBottom:3,fontWeight:500 }
const inp: React.CSSProperties = { width:'100%',padding:'6px 9px',border:'1px solid #e2e8f0',borderRadius:6,fontSize:'0.78rem',color:'#1e293b',background:'#f8fafc',outline:'none',fontFamily:'inherit' }
const btn: React.CSSProperties = { width:'100%',padding:'8px',borderRadius:7,border:'none',cursor:'pointer',fontSize:'0.8rem',fontWeight:700 }
