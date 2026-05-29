import { useState, useEffect, useRef } from 'react'
import { api } from '../../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Plus, Edit2, Trash2 } from 'lucide-react'
import AdminModal from '../../components/AdminModal'
import './admin.css'

export default function AdminPricing() {
  const [rules, setRules] = useState([])
  const [modal, setModal] = useState(null)
  const [form, setForm] = useState({ model_name: '', input_price: '', output_price: '', rate_multiplier: '1', currency: 'USD' })
  const ref = useRef(null)

  useEffect(() => { load() }, [])
  async function load() { api.admin.pricing.list().then(setRules).catch(console.error) }

  useGSAP(() => { gsap.from('.admin-pricing > *', { y: 20, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }) }, { scope: ref })

  function openAdd() { setForm({ model_name: '', input_price: '', output_price: '', rate_multiplier: '1', currency: 'USD' }); setModal('add') }
  function openEdit(r) { setForm({ model_name: r.model_name, input_price: String(r.input_price), output_price: String(r.output_price), rate_multiplier: String(r.rate_multiplier), currency: r.currency }); setModal(r.id) }
  async function handleSave() {
    const body = { model_name: form.model_name, input_price: Number(form.input_price), output_price: Number(form.output_price), rate_multiplier: Number(form.rate_multiplier), currency: form.currency }
    if (modal === 'add') await api.admin.pricing.create(body)
    else await api.admin.pricing.update(modal, body)
    setModal(null); load()
  }
  async function handleDelete(id) { if (window.confirm('确定删除？')) { await api.admin.pricing.remove(id); load() } }

  return (
    <div className="admin-pricing" ref={ref}>
      <div className="admin-page-header">
        <div><h1>计费与倍率</h1><p>管理 API 模型定价和费率倍率 · {rules.length} 条规则</p></div>
        <button className="btn btn-primary" onClick={openAdd}><Plus size={16} /> 添加规则</button>
      </div>
      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>模型名称</th><th>输入价格 ($/1K)</th><th>输出价格 ($/1K)</th><th>倍率</th><th>货币</th><th style={{ textAlign: 'right' }}>操作</th></tr></thead>
          <tbody>
            {rules.map(r => (
              <tr key={r.id}><td><strong>{r.model_name}</strong></td><td>${r.input_price}</td><td>${r.output_price}</td><td><span className="badge badge-primary">×{r.rate_multiplier}</span></td><td>{r.currency}</td>
                <td><div className="table-actions" style={{ justifyContent: 'flex-end', gap: 6, display: 'flex' }}>
                  <button className="btn btn-sm btn-ghost" onClick={() => openEdit(r)}><Edit2 size={14} /></button>
                  <button className="btn btn-sm btn-ghost" onClick={() => handleDelete(r.id)} style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button>
                </div></td></tr>
            ))}
          </tbody>
        </table>
      </div>
      {modal && (
        <AdminModal title={modal === 'add' ? '添加计费规则' : '编辑计费规则'} onClose={() => setModal(null)}>
          <div className="admin-form-grid">
            <div className="admin-form-group"><label>模型名称</label><input value={form.model_name} onChange={e => setForm({ ...form, model_name: e.target.value })} placeholder="gpt-4o" /></div>
            <div className="admin-form-group"><label>货币</label><input value={form.currency} onChange={e => setForm({ ...form, currency: e.target.value })} /></div>
            <div className="admin-form-group"><label>输入价格 ($/1K tokens)</label><input type="number" step="0.0001" value={form.input_price} onChange={e => setForm({ ...form, input_price: e.target.value })} /></div>
            <div className="admin-form-group"><label>输出价格 ($/1K tokens)</label><input type="number" step="0.0001" value={form.output_price} onChange={e => setForm({ ...form, output_price: e.target.value })} /></div>
          </div>
          <div className="admin-form-group"><label>倍率</label><input type="number" step="0.1" value={form.rate_multiplier} onChange={e => setForm({ ...form, rate_multiplier: e.target.value })} /></div>
          <div className="admin-btn-row">
            <button className="btn btn-ghost" onClick={() => setModal(null)}>取消</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={!form.model_name || !form.input_price || !form.output_price}>保存</button>
          </div>
        </AdminModal>
      )}
    </div>
  )
}
