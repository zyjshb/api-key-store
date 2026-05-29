import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../context/AuthContext'
import { api } from '../../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { BarChart, Bar, AreaChart, Area, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { DollarSign, TrendingUp, ShoppingBag, Users, Zap, AlertTriangle, Timer } from 'lucide-react'
import './admin.css'

const COLORS = ['#818cf8', '#f472b6', '#34d399', '#fbbf24', '#60a5fa', '#a78bfa']

export default function AdminDashboard() {
  const { user } = useAuth()
  const [data, setData] = useState(null)
  const ref = useRef(null)

  useEffect(() => { api.admin.dashboard().then(setData).catch(console.error) }, [])

  useGSAP(() => { gsap.from('.admin-dash > *', { y: 20, opacity: 0, duration: 0.4, stagger: 0.06, ease: 'power3.out' }) }, { scope: ref })

  if (!data) return <div className="admin-content"><p style={{ color: 'var(--color-text-muted)' }}>加载中...</p></div>

  const tooltipStyle = { background: '#111118', border: '1px solid #1e1e2e', borderRadius: 8, fontSize: 13 }

  return (
    <div className="admin-dash" ref={ref}>
      <div className="admin-page-header"><div><h1>数据大盘</h1><p>欢迎回来，{user?.name}</p></div></div>

      <div className="admin-stats-row" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))' }}>
        <div className="admin-stat-card"><div className="stat-icon"><DollarSign size={22} /></div><div className="stat-value">${data.totalRevenue.toFixed(2)}</div><div className="stat-label">总营收</div></div>
        <div className="admin-stat-card"><div className="stat-icon"><TrendingUp size={22} /></div><div className="stat-value">${data.todayRevenue.toFixed(2)}</div><div className="stat-label">今日营收</div></div>
        <div className="admin-stat-card"><div className="stat-icon"><ShoppingBag size={22} /></div><div className="stat-value">{data.totalOrders}</div><div className="stat-label">总订单</div></div>
        <div className="admin-stat-card"><div className="stat-icon"><Users size={22} /></div><div className="stat-value">{data.totalUsers}</div><div className="stat-label">用户数</div></div>
        <div className="admin-stat-card"><div className="stat-icon"><Zap size={22} /></div><div className="stat-value">{data.qps ?? '-'}</div><div className="stat-label">实时 QPS</div></div>
        <div className="admin-stat-card"><div className="stat-icon"><AlertTriangle size={22} /></div><div className="stat-value">{data.errorRate}%</div><div className="stat-label">今日错误率</div></div>
        <div className="admin-stat-card"><div className="stat-icon"><Timer size={22} /></div><div className="stat-value">{data.avgLatency}ms</div><div className="stat-label">平均延迟</div></div>
      </div>

      <div className="admin-chart-row">
        <div className="admin-card"><h3>30 天营收趋势</h3>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={data.revenue30d || []}>
              <defs><linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#818cf8" stopOpacity={0.4} /><stop offset="100%" stopColor="#818cf8" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" /><XAxis dataKey="date" tick={{ fill: '#6b7280', fontSize: 11 }} /><YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
              <Tooltip contentStyle={tooltipStyle} /><Area type="monotone" dataKey="revenue" stroke="#818cf8" fill="url(#revGrad)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="admin-card"><h3>24h 调用量</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={data.hours || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" /><XAxis dataKey="hour" tick={{ fill: '#6b7280', fontSize: 10 }} /><YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
              <Tooltip contentStyle={tooltipStyle} /><Bar dataKey="count" fill="#818cf8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="admin-chart-row">
        <div className="admin-card"><h3>24h Token 消耗</h3>
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={data.tokens || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" /><XAxis dataKey="hour" tick={{ fill: '#6b7280', fontSize: 10 }} /><YAxis tick={{ fill: '#6b7280', fontSize: 12 }} />
              <Tooltip contentStyle={tooltipStyle} /><Line type="monotone" dataKey="input" stroke="#818cf8" strokeWidth={2} dot={false} name="输入" /><Line type="monotone" dataKey="output" stroke="#f472b6" strokeWidth={2} dot={false} name="输出" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {data.topModels?.length > 0 && (
          <div className="admin-card"><h3>热门模型</h3>
            <div style={{ display: 'flex', alignItems: 'center' }}>
              <ResponsiveContainer width="60%" height={240}>
                <PieChart>
                  <Pie data={data.topModels} dataKey="c" nameKey="model_name" cx="50%" cy="50%" outerRadius={80}>{data.topModels.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie>
                  <Tooltip contentStyle={tooltipStyle} />
                </PieChart>
              </ResponsiveContainer>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginLeft: 16, flex: 1 }}>
                {data.topModels.map((m, i) => <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13 }}><span style={{ width: 10, height: 10, borderRadius: 3, background: COLORS[i % COLORS.length] }} /><span style={{ color: 'var(--color-text)' }}>{m.model_name}</span><span style={{ color: 'var(--color-text-muted)', marginLeft: 'auto' }}>{m.c}</span></div>)}
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="admin-card"><h3>最近订单</h3>
        <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>订单 ID</th><th>用户</th><th>金额</th><th>状态</th><th>时间</th></tr></thead><tbody>
          {data.recentOrders?.map(o => (<tr key={o.id}><td><code>#{String(o.id).padStart(8, '0')}</code></td><td>{o.user_email}</td><td><strong>${o.total.toFixed(2)}</strong></td><td><span className={`badge ${o.status === 'paid' ? 'badge-success' : o.status === 'completed' ? 'badge-primary' : 'badge-danger'}`}>{o.status === 'paid' ? '已支付' : o.status === 'completed' ? '已完成' : o.status}</span></td><td>{new Date(o.created_at * 1000).toLocaleDateString('zh-CN')}</td></tr>))}
        </tbody></table></div>
      </div>
    </div>
  )
}
