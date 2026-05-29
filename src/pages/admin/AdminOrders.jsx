import { useState, useEffect, useRef } from 'react'
import { api } from '../../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { CheckCircle2, XCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import './admin.css'

const STATUSES = ['', 'paid', 'completed', 'refunded']
const STATUS_LABELS = { paid: '已支付', completed: '已完成', refunded: '已退款' }

export default function AdminOrders() {
  const [data, setData] = useState({ orders: [], total: 0, page: 1, limit: 20 })
  const [filter, setFilter] = useState('')
  const ref = useRef(null)

  useEffect(() => { load() }, [filter, data.page])

  async function load() {
    const params = { page: data.page, limit: data.limit }
    if (filter) params.status = filter
    api.admin.orders.list(params).then(setData).catch(console.error)
  }

  useGSAP(() => { gsap.from('.admin-ord > *', { y: 20, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }) }, { scope: ref })

  async function handleStatus(id, status) { await api.admin.orders.updateStatus(id, status); load() }
  const totalPages = Math.ceil(data.total / data.limit)

  return (
    <div className="admin-ord" ref={ref}>
      <div className="admin-page-header">
        <div><h1>订单管理</h1><p>查看和管理所有客户订单 · {data.total} 个订单</p></div>
        <select className="form-input" style={{ width: 140 }} value={filter} onChange={e => { setFilter(e.target.value); setData(d => ({ ...d, page: 1 })) }}>
          <option value="">全部状态</option>
          {STATUSES.filter(Boolean).map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
        </select>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>订单 ID</th><th>用户</th><th>商品</th><th>金额</th><th>状态</th><th>时间</th><th style={{ textAlign: 'right' }}>操作</th></tr></thead>
          <tbody>
            {data.orders.map(o => (
              <tr key={o.id}>
                <td><code>#{String(o.id).padStart(8, '0')}</code></td>
                <td style={{ fontSize: 13 }}>{o.user_email}</td>
                <td><div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>{o.items?.map((it, i) => <span key={i} className="badge badge-gray" style={{ fontSize: 11 }}>{it.product_name} ×{it.quantity}</span>)}</div></td>
                <td><strong>${o.total.toFixed(2)}</strong></td>
                <td><span className={`badge ${o.status === 'paid' ? 'badge-success' : o.status === 'completed' ? 'badge-primary' : o.status === 'refunded' ? 'badge-danger' : 'badge-warning'}`}>{STATUS_LABELS[o.status] || o.status}</span></td>
                <td style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{new Date(o.created_at * 1000).toLocaleDateString('zh-CN')}</td>
                <td><div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                  {o.status === 'paid' && <button className="btn btn-sm btn-ghost" onClick={() => handleStatus(o.id, 'completed')} style={{ color: 'var(--color-primary-light)' }}><CheckCircle2 size={14} /> 完成</button>}
                  {(o.status === 'paid' || o.status === 'completed') && <button className="btn btn-sm btn-ghost" onClick={() => { if (window.confirm('确定退款？')) handleStatus(o.id, 'refunded') }} style={{ color: 'var(--color-danger)' }}><XCircle size={14} /> 退款</button>}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="admin-pagination" style={{ justifyContent: 'center' }}>
          <button disabled={data.page <= 1} onClick={() => setData(d => ({ ...d, page: d.page - 1 }))}><ChevronLeft size={16} /></button>
          <span>第 {data.page} / {totalPages} 页</span>
          <button disabled={data.page >= totalPages} onClick={() => setData(d => ({ ...d, page: d.page + 1 }))}><ChevronRight size={16} /></button>
        </div>
      )}
    </div>
  )
}
