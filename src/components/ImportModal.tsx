'use client'
import { useState } from 'react'

interface Props {
  onClose: () => void
  onDone:  () => void
  toast:   (msg: string, type?: 'ok' | 'err' | '') => void
}

export default function ImportModal({ onClose, onDone, toast }: Props) {
  const [csv,     setCsv]     = useState('')
  const [loading, setLoading] = useState(false)

  const handleImport = async () => {
    setLoading(true)
    try {
      const res  = await fetch('/api/import', { method:'POST', headers:{'Content-Type':'text/plain'}, body: csv })
      const data = await res.json()
      toast(`${data.updated} posições atualizadas. ${data.notFound} não encontradas.`, data.updated > 0 ? 'ok' : 'err')
      if (data.updated > 0) { onDone(); onClose() }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ position:'fixed',inset:0,background:'rgba(0,0,0,.5)',zIndex:500,display:'flex',alignItems:'center',justifyContent:'center' }} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background:'#fff',borderRadius:14,padding:24,width:460,maxWidth:'95vw',boxShadow:'0 4px 24px rgba(0,0,0,.2)' }}>
        <h2 style={{ fontSize:'0.95rem',fontWeight:700,marginBottom:6 }}>Importar Alocações via CSV</h2>
        <p style={{ fontSize:'0.75rem',color:'#64748b',marginBottom:10,lineHeight:1.6 }}>
          Cole o CSV abaixo. Colunas: <code>ENDEREÇO, PRODUTO, SKU, EMBALAGEM, TIPO, QTDE</code><br />
          A primeira linha pode ser cabeçalho. Endereços desconhecidos são ignorados.
        </p>
        <textarea
          value={csv} onChange={e => setCsv(e.target.value)}
          style={{ width:'100%',height:140,padding:'8px',border:'1px solid #e2e8f0',borderRadius:7,fontSize:'0.75rem',fontFamily:'monospace',outline:'none',resize:'vertical',color:'#1e293b' }}
          placeholder="PA001,Coca Cola 2L,CCC2L,PET,REFRIGERANTE,40&#10;PA002,Skol 350ml,SK350,LATA,CERVEJA,13"
        />
        <div style={{ display:'flex',gap:8,justifyContent:'flex-end',marginTop:12 }}>
          <button onClick={onClose} style={{ background:'#f8fafc',color:'#64748b',border:'1px solid #e2e8f0',padding:'7px 16px',borderRadius:7,cursor:'pointer',fontSize:'0.8rem' }}>Cancelar</button>
          <button onClick={handleImport} disabled={!csv.trim() || loading} style={{ background:'#1e40af',color:'#fff',border:'none',padding:'7px 16px',borderRadius:7,cursor:'pointer',fontSize:'0.8rem',fontWeight:700 }}>
            {loading ? 'Importando...' : '✓ Importar'}
          </button>
        </div>
      </div>
    </div>
  )
}
