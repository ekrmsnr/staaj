import { useState, useEffect } from 'react'
import { getApplications, createApplication, updateApplication, deleteApplication, getStats } from './api'
import { Plus, Search, LayoutGrid, List, X, Briefcase, FlaskConical, MessageSquare, Gift, Ban } from 'lucide-react'
import './index.css'
import './App.css'

const S = {
  applied:   { label:'Başvuruldu', color:'#60a5fa', bg:'rgba(96,165,250,0.08)',  border:'rgba(96,165,250,0.2)',  colBg:'rgba(96,165,250,0.03)'  },
  exam:      { label:'Sınav',      color:'#fbbf24', bg:'rgba(251,191,36,0.08)',  border:'rgba(251,191,36,0.2)',  colBg:'rgba(251,191,36,0.03)'  },
  interview: { label:'Mülakat',    color:'#c084fc', bg:'rgba(192,132,252,0.08)', border:'rgba(192,132,252,0.2)', colBg:'rgba(192,132,252,0.03)' },
  offer:     { label:'Teklif',     color:'#34d399', bg:'rgba(52,211,153,0.08)',  border:'rgba(52,211,153,0.2)',  colBg:'rgba(52,211,153,0.03)'  },
  rejected:  { label:'Red',        color:'#f87171', bg:'rgba(248,113,113,0.08)', border:'rgba(248,113,113,0.2)', colBg:'rgba(248,113,113,0.03)' },
}

const ICONS = { applied: Briefcase, exam: FlaskConical, interview: MessageSquare, offer: Gift, rejected: Ban }
const SOURCES = ['LinkedIn','Kariyer.net','Indeed','Şirket Sitesi','Referans','Diğer']
const EMPTY = { company:'',position:'',source:'',status:'applied',applied_date:'',deadline:'',next_step_date:'',notes:'',link:'' }

export default function App() {
  const [apps,setApps]     = useState([])
  const [stats,setStats]   = useState({})
  const [search,setSearch] = useState('')
  const [filter,setFilter] = useState('')
  const [view,setView]     = useState('kanban')
  const [modal,setModal]   = useState(null)
  const [form,setForm]     = useState(EMPTY)
  const [loading,setLoading] = useState(true)

  const load = async () => {
    try {
      const [a,s] = await Promise.all([
        getApplications({search:search||undefined,status:filter||undefined}),
        getStats()
      ])
      setApps(a.data); setStats(s.data)
    } catch(e){} finally {setLoading(false)}
  }

  useEffect(()=>{load()},[search,filter])

  const openAdd  = ()=>{ setForm(EMPTY); setModal('add') }
  const openEdit = app=>{ setForm({company:app.company,position:app.position,source:app.source||'',status:app.status,applied_date:app.applied_date||'',deadline:app.deadline||'',next_step_date:app.next_step_date||'',notes:app.notes||'',link:app.link||''}); setModal(app) }
  const save = async ()=>{ const p=Object.fromEntries(Object.entries(form).map(([k,v])=>[k,v===''?null:v])); modal==='add'?await createApplication(p):await updateApplication(modal.id,p); setModal(null); load() }
  const remove = async id=>{ if(!confirm('Silmek istediğine emin misin?'))return; await deleteApplication(id); load() }
  const statusChange = async (id,status)=>{ await updateApplication(id,{status}); load() }

  const offerRate = stats.total ? Math.round((stats.offer||0)/stats.total*100) : 0

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="logo">
          staaj<span className="logo-dot">.</span>
          <span className="logo-sub">beta</span>
        </div>

        <div className="sidebar-section-label">Durumlar</div>
        <nav>
          {Object.entries(S).map(([k,v])=>{
            const Icon = ICONS[k]
            return (
              <button key={k} className={`nav-item ${filter===k?'active':''}`}
                style={filter===k?{'--c':v.color}:{}}
                onClick={()=>setFilter(filter===k?'':k)}>
                <span className="nav-dot" style={{background:v.color}}></span>
                {v.label}
                <span className="nav-count">{stats[k]||0}</span>
              </button>
            )
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="footer-label">Toplam</div>
          <div className="footer-stat">
            <span className="total-num">{stats.total||0}</span>
            <span className="total-label">başvuru</span>
          </div>
          {stats.total > 0 && (
            <div style={{marginTop:10}}>
              <div style={{display:'flex',justifyContent:'space-between',marginBottom:5}}>
                <span style={{fontSize:10.5,color:'var(--muted)'}}>Teklif oranı</span>
                <span style={{fontSize:10.5,color:'var(--emerald)',fontFamily:'DM Mono',fontWeight:500}}>{offerRate}%</span>
              </div>
              <div style={{height:3,background:'var(--s3)',borderRadius:2}}>
                <div style={{height:'100%',width:offerRate+'%',background:'var(--emerald)',borderRadius:2,transition:'width .6s ease'}}></div>
              </div>
            </div>
          )}
        </div>
      </aside>

      <main className="main">
        <div className="stats-bar">
          {Object.entries(S).map(([k,v])=>{
            const Icon = ICONS[k]
            return (
              <div className="stat-item" key={k}>
                <div className="stat-icon" style={{background:v.bg}}>
                  <Icon size={15} color={v.color}/>
                </div>
                <div className="stat-info">
                  <span className="stat-num" style={{color:v.color}}>{stats[k]||0}</span>
                  <span className="stat-label">{v.label}</span>
                </div>
              </div>
            )
          })}
        </div>

        <header className="topbar">
          <div className="search-wrap">
            <Search size={14} className="search-icon"/>
            <input className="search-input" placeholder="Şirket veya pozisyon ara..."
              value={search} onChange={e=>setSearch(e.target.value)}/>
          </div>
          <div className="topbar-right">
            <button className={`view-btn ${view==='kanban'?'active':''}`} onClick={()=>setView('kanban')}><LayoutGrid size={15}/></button>
            <button className={`view-btn ${view==='list'?'active':''}`} onClick={()=>setView('list')}><List size={15}/></button>
            <button className="add-btn" onClick={openAdd}><Plus size={15}/> Başvuru Ekle</button>
          </div>
        </header>

        {loading ? <div className="empty">Yükleniyor…</div>
          : view==='kanban'
          ? <KanbanView apps={apps} onEdit={openEdit} onDelete={remove} onStatusChange={statusChange}/>
          : <ListView   apps={apps} onEdit={openEdit} onDelete={remove}/>
        }
      </main>

      {modal && <Modal title={modal==='add'?'Yeni Başvuru':'Başvuruyu Düzenle'} form={form} setForm={setForm} onSave={save} onClose={()=>setModal(null)}/>}
    </div>
  )
}

function KanbanView({apps,onEdit,onDelete,onStatusChange}) {
  return (
    <div className="kanban">
      {Object.entries(S).map(([status,cfg])=>{
        const cols = apps.filter(a=>a.status===status)
        return (
          <div className="kanban-col" key={status}>
            <div className="kanban-col-bg" style={{'--col-bg':cfg.colBg,'--col-border':cfg.border}}>
              <div className="kanban-header">
                <span className="kanban-dot" style={{background:cfg.color}}></span>
                <span className="kanban-title">{cfg.label}</span>
                <span className="kanban-count">{cols.length}</span>
              </div>
              {cols.map(app=><AppCard key={app.id} app={app} onEdit={onEdit} onDelete={onDelete} onStatusChange={onStatusChange}/>)}
              {cols.length===0 && <div className="kanban-empty">Henüz yok</div>}
            </div>
          </div>
        )
      })}
    </div>
  )
}

function AppCard({app,onEdit,onDelete,onStatusChange}) {
  const cfg = S[app.status]
  return (
    <div className="card" style={{'--card-color':cfg.color}} onClick={()=>onEdit(app)}>
      <div className="card-top">
        <div className="card-company">{app.company}</div>
        <div className="card-position">{app.position}</div>
      </div>
      <div className="card-tags">
        {app.source && <span className="card-tag source">{app.source}</span>}
      </div>
      {app.next_step_date && <div className="card-date">📅 {app.next_step_date}</div>}
      {app.notes && <div className="card-notes">{app.notes.slice(0,70)}{app.notes.length>70?'…':''}</div>}
      <div className="card-footer" onClick={e=>e.stopPropagation()}>
        <select className="status-select" value={app.status} style={{color:cfg.color}}
          onChange={e=>onStatusChange(app.id,e.target.value)}>
          {Object.entries(S).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
        </select>
        <button className="del-btn" onClick={()=>onDelete(app.id)}><X size={12}/></button>
      </div>
    </div>
  )
}

function ListView({apps,onEdit,onDelete}) {
  return (
    <div className="list-view">
      <div className="list-header">
        <span>Şirket</span><span>Pozisyon</span><span>Kaynak</span>
        <span>Durum</span><span>Son Adım</span><span></span>
      </div>
      <hr className="list-divider"/>
      {apps.length===0 && <div className="empty">Henüz başvuru yok</div>}
      {apps.map(app=>{
        const cfg = S[app.status]
        return (
          <div className="list-row" key={app.id} onClick={()=>onEdit(app)}>
            <span className="list-company">{app.company}</span>
            <span>{app.position}</span>
            <span className="list-muted">{app.source||'—'}</span>
            <span>
              <span className="status-badge" style={{color:cfg.color,borderColor:cfg.border,background:cfg.bg}}>
                {cfg.label}
              </span>
            </span>
            <span className="list-muted" style={{fontFamily:'DM Mono',fontSize:11.5}}>{app.next_step_date||'—'}</span>
            <span onClick={e=>e.stopPropagation()}>
              <button className="del-btn" onClick={()=>onDelete(app.id)}><X size={12}/></button>
            </span>
          </div>
        )
      })}
    </div>
  )
}

function Modal({title,form,setForm,onSave,onClose}) {
  const f = k=>e=>setForm(p=>({...p,[k]:e.target.value}))
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-header">
          <h3>{title}</h3>
          <button className="modal-close" onClick={onClose}><X size={16}/></button>
        </div>
        <div className="modal-body">
          <div className="form-row"><label>Şirket *</label><input placeholder="Abdi İbrahim" value={form.company} onChange={f('company')}/></div>
          <div className="form-row"><label>Pozisyon *</label><input placeholder="Stajyer — Ar-Ge" value={form.position} onChange={f('position')}/></div>
          <div className="form-grid">
            <div className="form-row"><label>Kaynak</label>
              <select value={form.source} onChange={f('source')}>
                <option value="">Seç…</option>
                {SOURCES.map(s=><option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div className="form-row"><label>Durum</label>
              <select value={form.status} onChange={f('status')}>
                {Object.entries(S).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
          </div>
          <div className="form-grid">
            <div className="form-row"><label>Başvuru Tarihi</label><input type="date" value={form.applied_date} onChange={f('applied_date')}/></div>
            <div className="form-row"><label>Son Başvuru</label><input type="date" value={form.deadline} onChange={f('deadline')}/></div>
            <div className="form-row"><label>Sonraki Adım</label><input type="date" value={form.next_step_date} onChange={f('next_step_date')}/></div>
          </div>
          <div className="form-row"><label>İlan Linki</label><input placeholder="https://…" value={form.link} onChange={f('link')}/></div>
          <div className="form-row"><label>Notlar</label><textarea rows={3} placeholder="Sınav detayları, mülakat notları, hatırlatıcılar…" value={form.notes} onChange={f('notes')}/></div>
        </div>
        <div className="modal-footer">
          <button className="btn-cancel" onClick={onClose}>İptal</button>
          <button className="btn-save" onClick={onSave} disabled={!form.company||!form.position}>Kaydet</button>
        </div>
      </div>
    </div>
  )
}
