import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useProducts } from '../context/ProductContext'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Plus, Edit2, Trash2, Package, X } from 'lucide-react'
import './AdminPage.css'

const CATS = [
  { id: 'ai-ml', name: 'AI & ML' },
  { id: 'search', name: 'Search' },
  { id: 'cloud', name: 'Cloud' },
  { id: 'data', name: 'Data' },
  { id: 'payment', name: 'Payment' },
]

export default function AdminProducts() {
  const { products, addProduct, updateProduct, deleteProduct } = useProducts()
  const [showForm, setShowForm] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', category: 'ai-ml', provider: '', description: '', price: '', originalPrice: '', quota: '', icon: '', gradient: '', features: '' })
  const ref = useRef(null)

  useGSAP(() => {
    gsap.from('.admin-content', { y: 30, opacity: 0, duration: 0.6, ease: 'power3.out' })
  }, { scope: ref })

  function openAdd() {
    setEditing(null)
    setForm({ name: '', category: 'ai-ml', provider: '', description: '', price: '', originalPrice: '', quota: '', icon: '', gradient: '', features: '' })
    setShowForm(true)
  }

  function openEdit(p) {
    setEditing(p.id)
    setForm({ name: p.name, category: p.category, provider: p.provider, description: p.description, price: String(p.price), originalPrice: p.originalPrice ? String(p.originalPrice) : '', quota: p.quota, icon: p.icon || '', gradient: p.gradient || '', features: (p.features || []).join('\n') })
    setShowForm(true)
  }

  function handleSave() {
    const data = {
      name: form.name, category: form.category, provider: form.provider, description: form.description,
      price: Number(form.price), originalPrice: form.originalPrice ? Number(form.originalPrice) : undefined,
      quota: form.quota, icon: form.icon || '📦',
      gradient: form.gradient || 'linear-gradient(135deg, #6b7280, #4b5563)',
      features: form.features.split('\n').filter(Boolean), stock: 999,
    }
    if (editing) { updateProduct(editing, data) }
    else { addProduct(data) }
    setShowForm(false)
  }

  function handleDelete(id, name) {
    if (window.confirm(`确定删除 "${name}"？此操作不可撤销。`)) { deleteProduct(id) }
  }

  return (
    <div className="page admin-page" ref={ref}>
      <div className="container">
        <div className="admin-header">
          <div>
            <h1>商品管理</h1>
            <p>管理 API 密钥商品列表 · {products.length} 个商品</p>
          </div>
          <div className="admin-header-actions">
            <Link to="/admin/orders" className="btn btn-ghost btn-sm">订单管理</Link>
            <button className="btn btn-primary" onClick={openAdd}>
              <Plus size={16} /> 添加商品
            </button>
          </div>
        </div>

        <div className="admin-content">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>商品</th>
                  <th>分类</th>
                  <th>价格</th>
                  <th>配额</th>
                  <th style={{ textAlign: 'right' }}>操作</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="table-product">
                        <div className="table-product-icon" style={{ background: p.gradient }}>{p.icon}</div>
                        <div>
                          <span className="table-product-name">{p.name}</span>
                          <span className="table-product-meta">{p.provider}</span>
                        </div>
                      </div>
                    </td>
                    <td><span className="badge badge-primary">{p.category}</span></td>
                    <td><strong>${p.price}</strong></td>
                    <td className="text-muted">{p.quota}</td>
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-sm btn-ghost" onClick={() => openEdit(p)}><Edit2 size={14} /></button>
                        <button className="btn btn-sm btn-ghost" onClick={() => handleDelete(p.id, p.name)} style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {showForm && (
          <>
            <div className="modal-backdrop" onClick={() => setShowForm(false)} />
            <div className="modal glass">
              <div className="modal-header">
                <h2>{editing ? '编辑商品' : '添加新商品'}</h2>
                <button className="btn-ghost modal-close-btn" onClick={() => setShowForm(false)}><X size={18} /></button>
              </div>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">商品名称</label>
                  <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="如: OpenAI API Key" />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">分类</label>
                    <select className="form-input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                      {CATS.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">供应商</label>
                    <input className="form-input" value={form.provider} onChange={(e) => setForm({ ...form, provider: e.target.value })} placeholder="如: OpenAI" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">描述</label>
                  <textarea className="form-input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="form-row form-row-3">
                  <div className="form-group">
                    <label className="form-label">价格 ($)</label>
                    <input className="form-input" type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="5" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">原价 ($)</label>
                    <input className="form-input" type="number" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: e.target.value })} placeholder="可选" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">配额</label>
                    <input className="form-input" value={form.quota} onChange={(e) => setForm({ ...form, quota: e.target.value })} placeholder="如: 1000 req/mo" />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">图标 Emoji</label>
                    <input className="form-input" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} placeholder="🤖" />
                  </div>
                  <div className="form-group">
                    <label className="form-label">CSS 渐变</label>
                    <input className="form-input" value={form.gradient} onChange={(e) => setForm({ ...form, gradient: e.target.value })} placeholder="linear-gradient(...)" />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">功能列表（每行一项）</label>
                  <textarea className="form-input" rows={4} value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-ghost" onClick={() => setShowForm(false)}>取消</button>
                <button className="btn btn-primary" onClick={handleSave} disabled={!form.name || !form.price}>
                  {editing ? '保存更改' : '添加商品'}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
