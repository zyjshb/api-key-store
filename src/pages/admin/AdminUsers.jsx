import { useState, useEffect, useRef } from 'react'
import { api } from '../../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Search, X, Edit2, Plus, UserPlus, Trash2 } from 'lucide-react'
import AdminModal from '../../components/AdminModal'
import './admin.css'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [detail, setDetail] = useState(null)
  const [tab, setTab] = useState('quota')
  const [quotaForm, setQuotaForm] = useState({})
  const [keyModal, setKeyModal] = useState(false)
  const [newKey, setNewKey] = useState(null)
  const [keyProduct, setKeyProduct] = useState('')
  const [addModal, setAddModal] = useState(false)
  const [addForm, setAddForm] = useState({ name: '', email: '', password: '', role: 'user' })
  const ref = useRef(null)

  useEffect(() => { load() }, [search])
  async function load() { api.admin.users.list(search ? { search } : undefined).then(setUsers).catch(console.error) }
  async function loadDetail(id) { api.admin.users.get(id).then(setDetail).catch(console.error) }

  useGSAP(() => { gsap.from('.admin-users > *', { y: 20, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }) }, { scope: ref })

  function openDetail(u) { loadDetail(u.id); setTab('quota') }
  async function handleQuotaSave() {
    await api.admin.users.updateQuota(detail.id, { total_requests: Number(quotaForm.total_requests ?? detail.quota?.total_requests ?? 1000), total_tokens: Number(quotaForm.total_tokens ?? detail.quota?.total_tokens ?? 1000000), reset_period: quotaForm.reset_period ?? detail.quota?.reset_period ?? 'monthly' })
    loadDetail(detail.id)
  }
  async function handleDeleteUser(id, name) { if (!window.confirm(`确定删除用户 "${name}"？此操作不可撤销。`)) return; try { await api.admin.users.remove(id); load() } catch (e) { alert(e.message) } }
  async function handleGenerateKey() {
    const r = await api.admin.users.createKey(detail.id, { product_name: keyProduct || '手动发放' })
    setNewKey(r.key); setKeyModal(false); loadDetail(detail.id)
  }
  async function handleAddUser(e) { e.preventDefault(); await api.auth.register(addForm.name, addForm.email, addForm.password); setAddModal(false); setAddForm({ name: '', email: '', password: '', role: 'user' }); load() }

  return (
    <div className="admin-users" ref={ref}>
      <div className="admin-page-header">
        <div><h1>用户与 Key 管理</h1><p>管理用户额度和 API 密钥 · {users.length} 个用户</p></div>
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-primary" onClick={() => setAddModal(true)}><UserPlus size={16} /> 添加用户</button>
          <div className="input-icon-wrap" style={{ width: 220 }}><Search size={16} className="input-icon" /><input className="form-input has-icon" placeholder="搜索邮箱或昵称..." value={search} onChange={e => setSearch(e.target.value)} /></div>
        </div>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>用户</th><th>角色</th><th>额度 (请求)</th><th>额度 (Token)</th><th>注册时间</th><th style={{ textAlign: 'right' }}>操作</th></tr></thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id}><td><div><strong>{u.name}</strong><br /><span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{u.email}</span></div></td><td><span className={`badge ${u.role === 'admin' ? 'badge-danger' : 'badge-primary'}`}>{u.role}</span></td><td>{u.quota ? `${u.quota.used_requests} / ${u.quota.total_requests}` : '-'}</td><td>{u.quota ? `${u.quota.used_tokens} / ${u.quota.total_tokens}` : '-'}</td><td style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{new Date(u.created_at * 1000).toLocaleDateString('zh-CN')}</td>
                <td><div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}><button className="btn btn-sm btn-ghost" onClick={() => openDetail(u)} style={{ color: 'var(--color-primary-light)' }}><Edit2 size={14} /> 管理</button><button className="btn btn-sm btn-ghost" onClick={() => handleDeleteUser(u.id, u.name)} style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button></div></td></tr>
            ))}
          </tbody>
        </table>
      </div>

      {detail && (
        <AdminModal title={<>{detail.name} <span style={{ fontSize: 13, color: 'var(--color-text-muted)', fontWeight: 400 }}>{detail.email}</span></>} onClose={() => { setDetail(null); setNewKey(null) }} width={600}>
          <div className="admin-tabs">
            {['quota', 'keys', 'orders'].map(t => (<button key={t} className={`admin-tab ${tab === t ? 'active' : ''}`} onClick={() => setTab(t)}>{t === 'quota' ? '额度管理' : t === 'keys' ? 'API Keys' : '订单记录'}</button>))}
          </div>
          {tab === 'quota' && (
            <div><div className="admin-form-grid"><div className="admin-form-group"><label>总请求数</label><input type="number" defaultValue={detail.quota?.total_requests ?? 1000} onChange={e => setQuotaForm(q => ({ ...q, total_requests: e.target.value }))} /></div><div className="admin-form-group"><label>总 Token 数</label><input type="number" defaultValue={detail.quota?.total_tokens ?? 1000000} onChange={e => setQuotaForm(q => ({ ...q, total_tokens: e.target.value }))} /></div></div>
            <div className="admin-form-group"><label>重置周期</label><select defaultValue={detail.quota?.reset_period ?? 'monthly'} onChange={e => setQuotaForm(q => ({ ...q, reset_period: e.target.value }))}><option value="daily">每天</option><option value="weekly">每周</option><option value="monthly">每月</option><option value="never">不重置</option></select></div>
            <div className="admin-btn-row"><button className="btn btn-primary" onClick={handleQuotaSave}>保存额度</button></div></div>
          )}
          {tab === 'keys' && (
            <div><button className="btn btn-primary btn-sm" style={{ marginBottom: 16 }} onClick={() => setKeyModal(true)}><Plus size={14} /> 生成 Key</button>
              {detail.keys?.length > 0 ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>商品</th><th>Key</th><th>创建时间</th></tr></thead><tbody>{detail.keys.map(k => (<tr key={k.id}><td>{k.product_name}</td><td><code style={{ fontSize: 12 }}>{k.key.slice(0, 16)}...</code></td><td style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{new Date(k.created_at * 1000).toLocaleDateString('zh-CN')}</td></tr>))}</tbody></table></div> : <p style={{ color: 'var(--color-text-muted)' }}>暂无 API Key</p>}
              {newKey && <div className="admin-card" style={{ marginTop: 16, borderColor: 'var(--color-primary)' }}><strong style={{ color: 'var(--color-primary-light)' }}>新 Key 已生成</strong><p style={{ wordBreak: 'break-all', fontFamily: 'monospace', fontSize: 13, margin: '8px 0' }}>{newKey}</p><span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>请立即复制，关闭后不可查看</span></div>}</div>
          )}
          {tab === 'orders' && (
            <div className="admin-table-wrap">{detail.orders?.length > 0 ? <table className="admin-table"><thead><tr><th>订单 ID</th><th>金额</th><th>状态</th><th>时间</th></tr></thead><tbody>{detail.orders.map(o => (<tr key={o.id}><td><code>#{String(o.id).padStart(8, '0')}</code></td><td>${o.total.toFixed(2)}</td><td><span className={`badge ${o.status === 'paid' ? 'badge-success' : 'badge-primary'}`}>{o.status}</span></td><td>{new Date(o.created_at * 1000).toLocaleDateString('zh-CN')}</td></tr>))}</tbody></table> : <p style={{ color: 'var(--color-text-muted)' }}>暂无订单</p>}</div>
          )}
        </AdminModal>
      )}

      {keyModal && (
        <AdminModal title="生成 API Key" onClose={() => setKeyModal(false)}>
          <div className="admin-form-group"><label>商品名称</label><input value={keyProduct} onChange={e => setKeyProduct(e.target.value)} placeholder="如：GPT-4o Key" /></div>
          <div className="admin-btn-row"><button className="btn btn-ghost" onClick={() => setKeyModal(false)}>取消</button><button className="btn btn-primary" onClick={handleGenerateKey}>生成</button></div>
        </AdminModal>
      )}

      {addModal && (
        <AdminModal title="添加用户" onClose={() => setAddModal(false)} width={440}>
          <form onSubmit={handleAddUser}>
            <div className="admin-form-group"><label>昵称</label><input value={addForm.name} onChange={e => setAddForm({ ...addForm, name: e.target.value })} required /></div>
            <div className="admin-form-group"><label>邮箱</label><input type="email" value={addForm.email} onChange={e => setAddForm({ ...addForm, email: e.target.value })} required /></div>
            <div className="admin-form-group"><label>密码</label><input type="password" value={addForm.password} onChange={e => setAddForm({ ...addForm, password: e.target.value })} required minLength={4} /></div>
            <div className="admin-btn-row"><button type="button" className="btn btn-ghost" onClick={() => setAddModal(false)}>取消</button><button type="submit" className="btn btn-primary" disabled={!addForm.name || !addForm.email || !addForm.password}>创建用户</button></div>
          </form>
        </AdminModal>
      )}
    </div>
  )
}
