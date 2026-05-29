import { useState, useEffect, useRef } from 'react'
import { api } from '../../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Plus, Edit2, Trash2, ToggleLeft, ToggleRight } from 'lucide-react'
import AdminModal from '../../components/AdminModal'
import './admin.css'

const SCOPES = ['global', 'per_user', 'per_key', 'per_model']
const ACTIONS = ['block', 'throttle', 'log_only']

export default function AdminRateLimit() {
  const [rules, setRules] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ name: '', scope: 'per_user', max_requests: '', window_seconds: '60', action: 'block' })
  const ref = useRef(null)

  useEffect(() => { load() }, [])
  async function load() { api.admin.ratelimit.list().then(setRules).catch(console.error) }

  useGSAP(() => { gsap.from('.admin-rl > *', { y: 20, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }) }, { scope: ref })

  function openAdd() { setForm({ name: '', scope: 'per_user', max_requests: '', window_seconds: '60', action: 'block' }); setModal('add') }
  function openEdit(r) { setForm({ name: r.name, scope: r.scope, max_requests: String(r.max_requests), window_seconds: String(r.window_seconds), action: r.action }); setModal(r.id) }
  async function handleSave() {
    const body = { name: form.name, scope: form.scope, max_requests: Number(form.max_requests), window_seconds: Number(form.window_seconds), action: form.action }
    if (modal === 'add') await api.admin.ratelimit.create(body)
    else await api.admin.ratelimit.update(modal, body)
    setModal(null); load()
  }
  async function handleToggle(id) { await api.admin.ratelimit.toggle(id); load() }
  async function handleDelete(id) { if (window.confirm('确定删除？')) { await api.admin.ratelimit.remove(id); load() } }

  return (
    <div className="admin-rl" ref={ref}>
      <div className="admin-page-header">
        <div><h1>风控限流</h1><p>配置 API 调用速率限制 · {rules.length} 条规则</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> 添加规则</button>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>名称</th><th>范围</th><th>最大请求</th><th>时间窗口</th><th>动作</th><th>状态</th><th style={{ textAlign: 'right' }}>操作</th></tr></thead>
          <tbody>
            {rules.map(r => (
              <tr key={r.id}><td><strong>{r.name}</strong></td><td><span className="badge badge-gray">{r.scope}</span></td><td>{r.max_requests}</td><td>{r.window_seconds}s</td>
                <td><span className={`badge ${r.action === 'block' ? 'badge-danger' : r.action === 'throttle' ? 'badge-warning' : 'badge-gray'}`}>{r.action}</span></td>
                <td><button className="btn btn-ghost" onClick={() => handleToggle(r.id)} style={{ color: r.enabled ? 'var(--color-primary-light)' : 'var(--color-text-muted)' }}>{r.enabled ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}</button></td>
                <td><div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button className="btn btn-sm btn-ghost" onClick={() => openEdit(r)}><Edit2 size={14} /></button>
                  <button className="btn btn-sm btn-ghost" onClick={() => handleDelete(r.id)} style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
                </div></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <AdminModal title={modal === 'add' ? '添加限流规则' : '编辑限流规则'} onClose={() => setModal(null)}>
          <div className="admin-form-group"><label>名称</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="全局限流" /></div>
          <div className="admin-form-grid">
            <div className="admin-form-group"><label>范围</label><select value={form.scope} onChange={e => setForm({ ...form, scope: e.target.value })}>{SCOPES.map(s => <option key={s} value={s}>{s}</option>)}</select></div>
            <div className="admin-form-group"><label>动作</label><select value={form.action} onChange={e => setForm({ ...form, action: e.target.value })}>{ACTIONS.map(a => <option key={a} value={a}>{a}</option>)}</select></div>
            <div className="admin-form-group"><label>最大请求数</label><input type="number" value={form.max_requests} onChange={e => setForm({ ...form, max_requests: e.target.value })} /></div>
            <div className="admin-form-group"><label>时间窗口 (秒)</label><input type="number" value={form.window_seconds} onChange={e => setForm({ ...form, window_seconds: e.target.value })} /></div>
          </div>
          <div className="admin-btn-row">
            <button className="btn btn-ghost" onClick={() => setModal(null)}>取消</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={!form.name || !form.max_requests}>保存</button>
          </div>
        </AdminModal>
      )}
    </div>
  )
}
