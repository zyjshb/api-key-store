import { useState, useEffect, useRef } from 'react'
import { api } from '../../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import './admin.css'

export default function AdminLogs() {
  const [data, setData] = useState({ logs: [], total: 0, page: 1, limit: 20 })
  const [stats, setStats] = useState(null)
  const [filter, setFilter] = useState({ user_id: '', model: '', from: '', to: '' })
  const ref = useRef(null)

  useEffect(() => { load(); loadStats() }, [filter, data.page])
  async function load() {
    const params = { page: data.page, limit: data.limit }
    if (filter.user_id) params.user_id = filter.user_id
    if (filter.model) params.model = filter.model
    if (filter.from) params.from = String(Math.floor(new Date(filter.from).getTime() / 1000))
    if (filter.to) params.to = String(Math.floor(new Date(filter.to).getTime() / 1000))
    api.admin.logs.list(params).then(setData).catch(console.error)
  }
  async function loadStats() { api.admin.logs.stats().then(setStats).catch(console.error) }

  useGSAP(() => { gsap.from('.admin-logs > *', { y: 20, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }) }, { scope: ref })

  const totalPages = Math.ceil(data.total / data.limit)
  const tooltipStyle = { background: '#111118', border: '1px solid #1e1e2e', borderRadius: 8, fontSize: 13 }

  return (
    <div className="admin-logs" ref={ref}>
      <div className="admin-page-header"><div><h1>调用明细</h1><p>API 调用日志、报错溯源与性能监控</p></div></div>

      {stats && (
        <div className="admin-stats-row">
          <div className="admin-stat-card"><div className="stat-label">今日调用</div><div className="stat-value" style={{ fontSize: 20 }}>{stats.callsToday}</div></div>
          <div className="admin-stat-card"><div className="stat-label">平均延迟</div><div className="stat-value" style={{ fontSize: 20 }}>{stats.avgLatency}ms</div></div>
          <div className="admin-stat-card"><div className="stat-label">错误率</div><div className="stat-value" style={{ fontSize: 20 }}>{stats.errorRate}%</div></div>
          <div className="admin-stat-card"><div className="stat-label">总费用</div><div className="stat-value" style={{ fontSize: 20 }}>${stats.totalCost.toFixed(4)}</div></div>
        </div>
      )}

      {stats?.hours && stats.hours.length > 0 && (
        <div className="admin-card"><h3>24h 调用趋势</h3>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={stats.hours}><CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" /><XAxis dataKey="hour" tick={{ fill: '#6b7280', fontSize: 11 }} /><YAxis tick={{ fill: '#6b7280', fontSize: 12 }} /><Tooltip contentStyle={tooltipStyle} /><Bar dataKey="count" fill="#a78bfa" radius={[4, 4, 0, 0]} /></BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap', alignItems: 'flex-end' }}>
        <div className="admin-form-group" style={{ marginBottom: 0, width: 140 }}><label>用户 ID</label><input value={filter.user_id} onChange={e => setFilter(f => ({ ...f, user_id: e.target.value }))} placeholder="用户 ID" /></div>
        <div className="admin-form-group" style={{ marginBottom: 0, width: 180 }}>
          <label>模型</label>
          <select value={filter.model} onChange={e => setFilter(f => ({ ...f, model: e.target.value }))}>
            <option value="">全部模型</option>
            {(stats?.modelNames || ['gpt-4o', 'gpt-4o-mini', 'claude-sonnet-4-20250514', 'claude-haiku', 'gemini-2.5-pro', 'gemini-2.5-flash']).map(m => <option key={m} value={m}>{m}</option>)}
          </select>
        </div>
        <div className="admin-form-group" style={{ marginBottom: 0, width: 180 }}><label>开始日期</label><input type="datetime-local" value={filter.from} onChange={e => setFilter(f => ({ ...f, from: e.target.value }))} /></div>
        <div className="admin-form-group" style={{ marginBottom: 0, width: 180 }}><label>结束日期</label><input type="datetime-local" value={filter.to} onChange={e => setFilter(f => ({ ...f, to: e.target.value }))} /></div>
        <button className="btn btn-ghost btn-sm" style={{ marginBottom: 2 }} onClick={() => setFilter({ user_id: '', model: '', from: '', to: '' })}>清除筛选</button>
      </div>

      <div className="admin-table-wrap">
        <table className="admin-table">
          <thead><tr><th>时间</th><th>用户</th><th>模型</th><th>Token (入/出)</th><th>延迟</th><th>状态</th><th>费用</th><th>报错信息</th><th>IP</th></tr></thead>
          <tbody>
            {data.logs.length === 0 && <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: 'var(--color-text-muted)' }}>暂无调用记录</td></tr>}
            {data.logs.map(l => (
              <tr key={l.id}>
                <td style={{ fontSize: 12, whiteSpace: 'nowrap' }}>{new Date(l.created_at * 1000).toLocaleString('zh-CN')}</td>
                <td style={{ fontSize: 13 }}>{l.user_email || l.user_id || '-'}</td>
                <td style={{ fontSize: 13 }}>{l.model_name || '-'}</td>
                <td style={{ fontSize: 13 }}>{l.request_tokens} / {l.response_tokens}</td>
                <td style={{ fontSize: 13 }}>{l.latency_ms}ms</td>
                <td><span className={`badge ${l.status_code < 400 ? 'badge-success' : l.status_code < 500 ? 'badge-warning' : 'badge-danger'}`}>{l.status_code}</span></td>
                <td style={{ fontSize: 13 }}>${l.cost.toFixed(6)}</td>
                <td style={{ fontSize: 11, color: 'var(--color-danger)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={l.error_message || ''}>{l.error_message || <span style={{ color: 'var(--color-text-muted)' }}>-</span>}</td>
                <td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{l.ip_address || '-'}</td>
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
