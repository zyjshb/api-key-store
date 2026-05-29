import { useState, useEffect, useRef } from 'react'
import { api } from '../../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Plus, Edit2, Trash2, Route } from 'lucide-react'
import AdminModal from '../../components/AdminModal'
import './admin.css'

const TYPES = ['openai', 'azure', 'claude', 'gemini', 'custom']

export default function AdminChannels() {
  const [channels, setChannels] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ name: '', provider_type: 'openai', base_url: '', api_key: '', priority: '0', config: '{}' })
  const [routesModal, setRoutesModal] = useState(null)
  const [routes, setRoutes] = useState([])
  const [routeForm, setRouteForm] = useState({ model_name: '', weight: '100' })
  const [editingRoute, setEditingRoute] = useState(null)
  const ref = useRef(null)

  useEffect(() => { load() }, [])
  async function load() { api.admin.channels.list().then(setChannels).catch(console.error) }
  async function loadRoutes(id) { api.admin.channels.routes(id).then(setRoutes).catch(console.error) }

  useGSAP(() => { gsap.from('.admin-ch > *', { y: 20, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }) }, { scope: ref })

  function openAdd() { setForm({ name: '', provider_type: 'openai', base_url: '', api_key: '', priority: '0', config: '{}' }); setModal('add') }
  function openEdit(c) { setForm({ name: c.name, provider_type: c.provider_type, base_url: c.base_url, api_key: c.api_key, priority: String(c.priority), config: c.config }); setModal(c.id) }
  async function handleSave() {
    const body = { ...form, priority: Number(form.priority), config: form.config ? JSON.parse(form.config) : {} }
    if (modal === 'add') await api.admin.channels.create(body)
    else await api.admin.channels.update(modal, body)
    setModal(null); load()
  }
  async function handleDelete(id) { if (window.confirm('确定删除？')) { await api.admin.channels.remove(id); load() } }

  async function openRoutes(c) { setRoutesModal(c.id); loadRoutes(c.id); setEditingRoute(null); setRouteForm({ model_name: '', weight: '100' }) }
  async function handleAddRoute() {
    await api.admin.channels.addRoute(routesModal, { model_name: routeForm.model_name, weight: Number(routeForm.weight) })
    setRouteForm({ model_name: '', weight: '100' }); loadRoutes(routesModal)
  }
  async function handleUpdateRoute(rid) {
    await api.admin.channels.updateRoute(routesModal, rid, { model_name: routeForm.model_name, weight: Number(routeForm.weight) })
    setEditingRoute(null); setRouteForm({ model_name: '', weight: '100' }); loadRoutes(routesModal)
  }
  async function handleDeleteRoute(rid) { await api.admin.channels.removeRoute(routesModal, rid); loadRoutes(routesModal) }

  return (
    <div className="admin-ch" ref={ref}>
      <div className="admin-page-header">
        <div><h1>渠道与路由</h1><p>管理上游 API 渠道和模型路由 · {channels.length} 个渠道</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> 添加渠道</button>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>名称</th><th>类型</th><th>Base URL</th><th>状态</th><th>优先级</th><th style={{ textAlign: 'right' }}>操作</th></tr></thead>
          <tbody>
            {channels.map(c => (
              <tr key={c.id}>
                <td><strong>{c.name}</strong></td>
                <td><span className="badge badge-primary">{c.provider_type}</span></td>
                <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{c.base_url}</td>
                <td><span className={`badge ${c.status === 'active' ? 'badge-success' : 'badge-gray'}`}>{c.status === 'active' ? '活跃' : '禁用'}</span></td>
                <td>{c.priority}</td>
                <td><div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                  <button className="btn btn-sm btn-ghost" onClick={() => openRoutes(c)} style={{ color: 'var(--color-primary-light)' }}><Route size={14} /> 路由</button>
                  <button className="btn btn-sm btn-ghost" onClick={() => openEdit(c)}><Edit2 size={14} /></button>
                  <button className="btn btn-sm btn-ghost" onClick={() => handleDelete(c.id)} style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {modal && (
        <AdminModal title={modal === 'add' ? '添加渠道' : '编辑渠道'} onClose={() => setModal(null)}>
          <div className="admin-form-group"><label>名称</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="OpenAI 主渠道" /></div>
          <div className="admin-form-grid">
            <div className="admin-form-group"><label>类型</label><select value={form.provider_type} onChange={e => setForm({ ...form, provider_type: e.target.value })}>{TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
            <div className="admin-form-group"><label>优先级</label><input type="number" value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} /></div>
          </div>
          <div className="admin-form-group"><label>Base URL</label><input value={form.base_url} onChange={e => setForm({ ...form, base_url: e.target.value })} placeholder="https://api.openai.com" /></div>
          <div className="admin-form-group"><label>API Key</label><input type="password" value={form.api_key} onChange={e => setForm({ ...form, api_key: e.target.value })} placeholder="sk-..." /></div>
          <div className="admin-form-group"><label>自定义配置 (JSON)</label><textarea rows={3} value={form.config} onChange={e => setForm({ ...form, config: e.target.value })} placeholder='{}' /></div>
          <div className="admin-btn-row">
            <button className="btn btn-ghost" onClick={() => setModal(null)}>取消</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={!form.name || !form.base_url}>保存</button>
          </div>
        </AdminModal>
      )}

      {routesModal && (
        <AdminModal title="模型路由管理" onClose={() => setRoutesModal(null)} width={600}>
          <div className="admin-table-wrap" style={{ marginBottom: 20 }}>
            <table className="admin-table">
              <thead><tr><th>模型名</th><th>权重</th><th>状态</th><th style={{ textAlign: 'right' }}>操作</th></tr></thead>
              <tbody>
                {routes.map(r => (
                  <tr key={r.id}>
                    {editingRoute === r.id ? (
                      <>
                        <td><input className="form-input" style={{ padding: '4px 8px', fontSize: 13 }} value={routeForm.model_name} onChange={e => setRouteForm({ ...routeForm, model_name: e.target.value })} /></td>
                        <td><input className="form-input" type="number" style={{ padding: '4px 8px', fontSize: 13, width: 80 }} value={routeForm.weight} onChange={e => setRouteForm({ ...routeForm, weight: e.target.value })} /></td>
                        <td>-</td>
                        <td><div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}><button className="btn btn-sm btn-primary" onClick={() => handleUpdateRoute(r.id)}>保存</button><button className="btn btn-sm btn-ghost" onClick={() => setEditingRoute(null)}>取消</button></div></td>
                      </>
                    ) : (
                      <>
                        <td><strong>{r.model_name}</strong></td>
                        <td>{r.weight}</td>
                        <td><span className={`badge ${r.enabled ? 'badge-success' : 'badge-gray'}`}>{r.enabled ? '启用' : '禁用'}</span></td>
                        <td><div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                          <button className="btn btn-sm btn-ghost" onClick={() => { setEditingRoute(r.id); setRouteForm({ model_name: r.model_name, weight: String(r.weight) }) }}><Edit2 size={14} /></button>
                          <button className="btn btn-sm btn-ghost" onClick={() => handleDeleteRoute(r.id)} style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
                        </div></td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'flex-end' }}>
            <div className="admin-form-group" style={{ flex: 1, marginBottom: 0 }}><label>模型名</label><input value={routeForm.model_name} onChange={e => setRouteForm({ ...routeForm, model_name: e.target.value })} placeholder="gpt-4o" /></div>
            <div className="admin-form-group" style={{ width: 100, marginBottom: 0 }}><label>权重</label><input type="number" value={routeForm.weight} onChange={e => setRouteForm({ ...routeForm, weight: e.target.value })} /></div>
            <button className="btn btn-primary" onClick={handleAddRoute} disabled={!routeForm.model_name} style={{ height: 38 }}><Plus size={16} /> 添加</button>
          </div>
        </AdminModal>
      )}
    </div>
  )
}
