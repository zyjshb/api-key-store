import { useState, useEffect, useRef } from 'react'
import { api } from '../../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Plus, X, Copy, Check, Eye, EyeOff, Trash2, CreditCard, Ticket, QrCode } from 'lucide-react'
import AdminModal from '../../components/AdminModal'
import './admin.css'

const TYPES = ['recharge', 'vip', 'quota']

export default function AdminCards() {
  const [data, setData] = useState({ cards: [], total: 0, page: 1, limit: 20 })
  const [stats, setStats] = useState({ active: 0, used: 0, unredeemed: 0 })
  const [batches, setBatches] = useState([])
  const [filter, setFilter] = useState({ status: '', type: '' })
  const [batchModal, setBatchModal] = useState(false)
  const [batchForm, setBatchForm] = useState({ count: '10', type: 'recharge', value: '', expires_in_days: '30' })
  const [batchResult, setBatchResult] = useState(null)
  const [revealed, setRevealed] = useState({})
  const [copied, setCopied] = useState(false)
  const [qrModal, setQrModal] = useState(null)
  const ref = useRef(null)

  useEffect(() => { load(); loadStats(); loadBatches() }, [filter, data.page])
  async function load() { const params = { page: data.page, limit: data.limit }; if (filter.status) params.status = filter.status; if (filter.type) params.type = filter.type; api.admin.cards.list(params).then(setData).catch(console.error) }
  async function loadStats() { api.admin.cards.stats().then(setStats).catch(console.error) }
  async function loadBatches() { api.admin.cards.batches().then(setBatches).catch(console.error) }

  useGSAP(() => { gsap.from('.admin-cards > *', { y: 20, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }) }, { scope: ref })

  async function handleBatch() { const r = await api.admin.cards.batch({ count: Number(batchForm.count), type: batchForm.type, value: Number(batchForm.value), expires_in_days: Number(batchForm.expires_in_days) }); setBatchResult(r); load(); loadStats(); loadBatches() }
  async function handleRevoke(id) { await api.admin.cards.update(id, { status: 'revoked' }); load(); loadStats() }
  async function handleDelete(id) { await api.admin.cards.remove(id); load(); loadStats() }
  function copyAll() { navigator.clipboard.writeText(batchResult.cards.map(c => c.code).join('\n')).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) }) }
  const totalPages = Math.ceil(data.total / data.limit)

  return (
    <div className="admin-cards" ref={ref}>
      <div className="admin-page-header"><div><h1>卡密系统</h1><p>管理充值卡密和兑换码</p></div><button className="btn btn-primary" onClick={() => { setBatchModal(true); setBatchResult(null); setBatchForm({ count: '10', type: 'recharge', value: '', expires_in_days: '30' }) }}><Plus size={16} /> 批量生成</button></div>
      <div className="admin-stats-row"><div className="admin-stat-card"><div className="stat-icon"><Ticket size={22} /></div><div className="stat-value">{stats.active}</div><div className="stat-label">活跃卡密</div></div><div className="admin-stat-card"><div className="stat-icon"><Check size={22} /></div><div className="stat-value">{stats.used}</div><div className="stat-label">已使用</div></div><div className="admin-stat-card"><div className="stat-icon"><CreditCard size={22} /></div><div className="stat-value">${stats.unredeemed.toFixed(2)}</div><div className="stat-label">未兑现价值</div></div></div>
      <div style={{ display: 'flex', gap: 10, marginBottom: 16 }}><select className="form-input" style={{ width: 120 }} value={filter.status} onChange={e => setFilter(f => ({ ...f, status: e.target.value }))}><option value="">全部状态</option><option value="active">活跃</option><option value="used">已使用</option><option value="expired">过期</option><option value="revoked">已回收</option></select><select className="form-input" style={{ width: 120 }} value={filter.type} onChange={e => setFilter(f => ({ ...f, type: e.target.value }))}><option value="">全部类型</option>{TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>卡密</th><th>类型</th><th>面值</th><th>状态</th><th>批次</th><th>使用者</th><th>过期</th><th style={{ textAlign: 'right' }}>操作</th></tr></thead><tbody>{data.cards.map(c => (<tr key={c.id}><td><div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><code style={{ fontSize: 12 }}>{revealed[c.id] ? c.code : c.code.slice(0, 8) + '****-****'}</code><button className="btn btn-ghost btn-sm" onClick={() => setRevealed(r => ({ ...r, [c.id]: !r[c.id] }))} style={{ padding: 2 }}>{revealed[c.id] ? <EyeOff size={14} /> : <Eye size={14} />}</button></div></td><td><span className="badge badge-primary">{c.type}</span></td><td><strong>${c.value}</strong></td><td><span className={`badge ${c.status === 'active' ? 'badge-success' : c.status === 'used' ? 'badge-primary' : c.status === 'expired' ? 'badge-warning' : 'badge-danger'}`}>{c.status}</span></td><td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{c.batch_id || '-'}</td><td style={{ fontSize: 13 }}>{c.used_email || '-'}</td><td style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{c.expires_at ? new Date(c.expires_at * 1000).toLocaleDateString('zh-CN') : '永不过期'}</td><td><div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>{c.status === 'active' && <button className="btn btn-sm btn-ghost" onClick={() => setQrModal(c)} title="查看二维码"><QrCode size={14} /></button>}{c.status === 'active' && <button className="btn btn-sm btn-ghost" onClick={() => handleRevoke(c.id)} style={{ color: 'var(--color-danger)' }}>回收</button>}<button className="btn btn-sm btn-ghost" onClick={() => handleDelete(c.id)} style={{ color: 'var(--color-danger)' }}><Trash2 size={14} /></button></div></td></tr>))}</tbody></table></div>
      {totalPages > 1 && <div className="admin-pagination" style={{ justifyContent: 'center' }}><button disabled={data.page <= 1} onClick={() => setData(d => ({ ...d, page: d.page - 1 }))}>上一页</button><span>第 {data.page} / {totalPages} 页</span><button disabled={data.page >= totalPages} onClick={() => setData(d => ({ ...d, page: d.page + 1 }))}>下一页</button></div>}
      {batches.length > 0 && <div className="admin-card" style={{ marginTop: 24 }}><h3>批次记录</h3><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>批次 ID</th><th>类型</th><th>面值</th><th>总数</th><th>活跃</th><th>已用</th><th>时间</th></tr></thead><tbody>{batches.map(b => (<tr key={b.batch_id}><td><code style={{ fontSize: 11 }}>{b.batch_id}</code></td><td><span className="badge badge-primary">{b.type}</span></td><td>${b.value}</td><td>{b.count}</td><td>{b.active_count}</td><td>{b.used_count}</td><td style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{new Date(b.created_at * 1000).toLocaleDateString('zh-CN')}</td></tr>))}</tbody></table></div></div>}

      {batchModal && (
        <AdminModal title="批量生成卡密" onClose={() => { setBatchModal(false); setBatchResult(null) }} width={550}>
          {batchResult ? (<div><p style={{ color: 'var(--color-text-muted)', marginBottom: 12 }}>已生成 {batchResult.count} 张卡密（批次：{batchResult.batch_id}）</p><div className="admin-card" style={{ maxHeight: 250, overflow: 'auto', padding: 12, marginBottom: 12 }}>{batchResult.cards.map((c, i) => <div key={i} style={{ fontFamily: 'monospace', fontSize: 13, padding: '3px 0' }}>{c.code}</div>)}</div><div className="admin-btn-row"><button className="btn btn-ghost" onClick={() => { setBatchModal(false); setBatchResult(null) }}>关闭</button><button className="btn btn-primary" onClick={copyAll}><Copy size={14} /> {copied ? '已复制' : '全部复制'}</button></div></div>) : (<div><div className="admin-form-grid"><div className="admin-form-group"><label>数量</label><input type="number" value={batchForm.count} onChange={e => setBatchForm({ ...batchForm, count: e.target.value })} /></div><div className="admin-form-group"><label>类型</label><select value={batchForm.type} onChange={e => setBatchForm({ ...batchForm, type: e.target.value })}>{TYPES.map(t => <option key={t} value={t}>{t}</option>)}</select></div><div className="admin-form-group"><label>面值 ($)</label><input type="number" step="0.01" value={batchForm.value} onChange={e => setBatchForm({ ...batchForm, value: e.target.value })} /></div><div className="admin-form-group"><label>过期天数</label><input type="number" value={batchForm.expires_in_days} onChange={e => setBatchForm({ ...batchForm, expires_in_days: e.target.value })} /></div></div><div className="admin-btn-row"><button className="btn btn-ghost" onClick={() => setBatchModal(false)}>取消</button><button className="btn btn-primary" onClick={handleBatch} disabled={!batchForm.value || !batchForm.count}>开始生成</button></div></div>)}
        </AdminModal>
      )}

      {qrModal && (
        <AdminModal title="卡密二维码" onClose={() => setQrModal(null)} width={400}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 16, fontSize: 14 }}>用户扫码即可兑换，无需手动输入</p>
            <img src={`https://api.qrserver.com/v1/create-qr-code/?size=220x220&data=${encodeURIComponent(window.location.origin + '/redeem?code=' + qrModal.code)}`} alt="QR" style={{ background: '#fff', padding: 12, borderRadius: 12 }} />
            <div style={{ marginTop: 16, background: 'var(--color-bg)', borderRadius: 8, padding: 12 }}>
              <code style={{ fontSize: 14 }}>{qrModal.code}</code>
            </div>
            <p style={{ color: 'var(--color-text-muted)', fontSize: 12, marginTop: 8 }}>
              {window.location.origin}/redeem?code={qrModal.code}
            </p>
            <div className="admin-btn-row" style={{ justifyContent: 'center' }}>
              <button className="btn btn-primary btn-sm" onClick={() => { navigator.clipboard.writeText(qrModal.code); setCopied(true); setTimeout(() => setCopied(false), 2000) }}>
                <Copy size={14} /> {copied ? '已复制' : '复制卡密'}
              </button>
            </div>
          </div>
        </AdminModal>
      )}
    </div>
  )
}
