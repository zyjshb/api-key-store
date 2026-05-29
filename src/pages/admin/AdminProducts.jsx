import { useState, useEffect, useRef } from 'react'
import { api } from '../../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Plus, Edit2, Trash2 } from 'lucide-react'
import AdminModal from '../../components/AdminModal'
import './admin.css'

const CATS = ['ai-ml', 'search', 'cloud', 'data', 'payment']

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ name: '', category: 'ai-ml', provider: '', description: '', price: '', original_price: '', quota: '', icon: '📦', gradient: '', features: '', billing_mode: 'subscription' })
  const ref = useRef(null)

  useEffect(() => { load() }, [])
  async function load() { api.products.list().then(setProducts).catch(console.error) }

  useGSAP(() => { gsap.from('.admin-prod > *', { y: 20, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }) }, { scope: ref })

  function openAdd() { setForm({ name: '', category: 'ai-ml', provider: '', description: '', price: '', original_price: '', quota: '', icon: '📦', gradient: '', features: '', billing_mode: 'subscription' }); setModal('add') }
  function openEdit(p) { setForm({ name: p.name, category: p.category, provider: p.provider, description: p.description, price: String(p.price), original_price: p.original_price ? String(p.original_price) : '', quota: p.quota, icon: p.icon || '📦', gradient: p.gradient || '', features: (p.features || []).join('\n'), billing_mode: p.billing_mode || 'subscription' }); setModal(p.id) }
  async function handleSave() {
    const data = { name: form.name, category: form.category, provider: form.provider, description: form.description, price: Number(form.price), original_price: form.original_price ? Number(form.original_price) : undefined, quota: form.quota, icon: form.icon || '📦', gradient: form.gradient || 'linear-gradient(135deg, #6b7280, #4b5563)', features: form.features.split('\n').filter(Boolean), stock: 999, billing_mode: form.billing_mode }
    if (modal === 'add') await api.products.create(data)
    else await api.products.update(modal, data)
    setModal(null); load()
  }
  async function handleDelete(id, name) { if (window.confirm(`确定删除 "${name}"？`)) { await api.products.remove(id); load() } }

  return (
    <div className="admin-prod" ref={ref}>
      <div className="admin-page-header">
        <div><h1>商品管理</h1><p>管理商城 API Key 商品 · {products.length} 个商品</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> 添加商品</button>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>商品</th><th>分类</th><th>模式</th><th>价格</th><th>配额</th><th style={{ textAlign: 'right' }}>操作</th></tr></thead>
          <tbody>
            {products.map(p => (
              <tr key={p.id}>
                <td><div style={{ display: 'flex', alignItems: 'center', gap: 10 }}><div style={{ width: 36, height: 36, borderRadius: 8, background: p.gradient, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, flexShrink: 0 }}>{p.icon}</div><div><strong>{p.name}</strong><br /><span style={{ fontSize: 11, color: 'var(--color-text-muted)' }}>{p.description?.slice(0, 40)}...</span></div></div></td>
                <td><span className="badge badge-primary">{p.category}</span></td>
                <td><span className={`badge ${p.billing_mode === 'payg' ? 'badge-warning' : 'badge-primary'}`}>{p.billing_mode === 'payg' ? '按量付费' : '包月'}</span></td>
                <td><strong>${p.price}</strong></td><td style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{p.quota}</td>
                <td><div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}><button className="btn btn-sm btn-ghost" onClick={() => openEdit(p)}><Edit2 size={14} /></button><button className="btn btn-sm btn-ghost" onClick={() => handleDelete(p.id, p.name)} style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <AdminModal title={modal === 'add' ? '添加商品' : '编辑商品'} onClose={() => setModal(null)} width={560}>
          <div className="admin-form-group"><label>商品名称</label><input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="如: OpenAI API Key" /></div>
          <div className="admin-form-grid">
            <div className="admin-form-group"><label>分类</label><select value={form.category} onChange={e => setForm({ ...form, category: e.target.value })}>{CATS.map(c => <option key={c} value={c}>{c}</option>)}</select></div>
            <div className="admin-form-group"><label>供应商</label><input value={form.provider} onChange={e => setForm({ ...form, provider: e.target.value })} placeholder="如: OpenAI" /></div>
          </div>
          <div className="admin-form-group"><label>描述</label><textarea rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} /></div>
          <div className="admin-form-group"><label>计费模式</label><select value={form.billing_mode} onChange={e => setForm({ ...form, billing_mode: e.target.value })}><option value="subscription">包月订阅</option><option value="payg">按量付费 (PAYG)</option></select></div>
          <div className="admin-form-grid">
            <div className="admin-form-group"><label>价格 ($)</label><input type="number" step="0.01" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} /></div>
            <div className="admin-form-group"><label>原价 ($)</label><input type="number" step="0.01" value={form.original_price} onChange={e => setForm({ ...form, original_price: e.target.value })} /></div>
            <div className="admin-form-group"><label>配额</label><input value={form.quota} onChange={e => setForm({ ...form, quota: e.target.value })} placeholder="1000 req/mo" /></div>
            <div className="admin-form-group"><label>图标 Emoji</label><input value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} placeholder="📦" /></div>
          </div>
          <div className="admin-form-group"><label>CSS 渐变</label><input value={form.gradient} onChange={e => setForm({ ...form, gradient: e.target.value })} placeholder="linear-gradient(...)" /></div>
          <div className="admin-form-group"><label>功能列表（每行一项）</label><textarea rows={3} value={form.features} onChange={e => setForm({ ...form, features: e.target.value })} /></div>
          <div className="admin-btn-row"><button className="btn btn-ghost" onClick={() => setModal(null)}>取消</button><button className="btn btn-primary" onClick={handleSave} disabled={!form.name || !form.price}>保存</button></div>
        </AdminModal>
      )}
    </div>
  )
}
