import { useState, useEffect, useRef } from 'react'
import { api } from '../../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { CheckCircle2, XCircle, Clock } from 'lucide-react'
import './admin.css'

export default function AdminRecharges() {
  const [list, setList] = useState([])
  const [filter, setFilter] = useState('pending')
  const ref = useRef(null)

  useEffect(() => { load() }, [filter])
  async function load() {
    const data = await api.admin.recharges.list(filter || undefined)
    setList(Array.isArray(data) ? data : [])
  }

  async function handleApprove(id) {
    if (!window.confirm('确认已收到该笔转账？')) return
    await api.admin.recharges.approve(id)
    load()
  }

  async function handleReject(id) {
    if (!window.confirm('确定拒绝该申请？')) return
    await api.admin.recharges.reject(id)
    load()
  }

  useGSAP(() => { gsap.from('.admin-rec > *', { y: 20, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }) }, { scope: ref })

  return (
    <div className="admin-rec" ref={ref}>
      <div className="admin-page-header">
        <div><h1>充值审核</h1><p>核对用户转账后审批到账</p></div>
        <select className="form-input" style={{ width: 140 }} value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="pending">待审核</option><option value="approved">已通过</option><option value="rejected">已拒绝</option><option value="">全部</option>
        </select>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>用户</th><th>金额</th><th>支付方式</th><th>验证码</th><th>流水号</th><th>备注</th><th>时间</th><th>状态</th><th style={{ textAlign: 'right' }}>操作</th></tr></thead>
          <tbody>
            {list.length === 0 && <tr><td colSpan={8} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>暂无充值申请</td></tr>}
            {list.map(r => (
              <tr key={r.id}>
                <td><div><strong>{r.user_name}</strong><br /><span style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{r.user_email}</span></div></td>
                <td><strong style={{ color: '#34d399', fontSize: 16 }}>${r.amount.toFixed(2)}</strong></td>
                <td><span className="badge badge-primary">{r.method === 'wechat' ? '微信' : r.method === 'alipay' ? '支付宝' : r.method === 'paypal' ? 'PayPal' : r.method}</span></td>
                <td><code style={{ fontSize: 16, letterSpacing: 2, fontWeight: 700, color: '#fbbf24' }}>{r.verify_code || '-'}</code></td>
                <td style={{ fontSize: 13 }}>{r.txn_id || '-'}</td>
                <td style={{ fontSize: 13, maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>{r.note || '-'}</td>
                <td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{new Date(r.created_at * 1000).toLocaleString('zh-CN')}</td>
                <td><span className={`badge ${r.status === 'approved' ? 'badge-success' : r.status === 'rejected' ? 'badge-danger' : 'badge-warning'}`}>{r.status === 'pending' ? '待审核' : r.status === 'approved' ? '已通过' : '已拒绝'}</span></td>
                <td><div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
                  {r.status === 'pending' && <>
                    <button className="btn btn-sm btn-primary" onClick={() => handleApprove(r.id)}><CheckCircle2 size={14} /> 确认到账</button>
                    <button className="btn btn-sm btn-ghost" onClick={() => handleReject(r.id)} style={{ color: 'var(--color-danger)' }}><XCircle size={14} /></button>
                  </>}
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
