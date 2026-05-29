import { useState, useRef, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrderContext'
import { api } from '../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import {
  Key, ClipboardList, BarChart3, Copy, ExternalLink,
  Activity, Zap, TrendingUp, Clock, AlertCircle,
  Eye, EyeOff, CheckCircle2, Wallet, Gift, ArrowDown, ArrowUp
} from 'lucide-react'
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line
} from 'recharts'
import './DashboardPage.css'

const COLORS = ['#6366f1', '#a78bfa', '#22d3ee', '#34d399', '#fbbf24']

function generateMockUsage() {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  return days.map((day) => ({
    name: day,
    requests: Math.floor(Math.random() * 300) + 50,
    errors: Math.floor(Math.random() * 15),
    latency: Math.floor(Math.random() * 80) + 20,
  }))
}

function generatePieData(apiKeys) {
  if (apiKeys.length === 0) return [{ name: '无数据', value: 1 }]
  return apiKeys.map((k, i) => ({
    name: k.productName,
    value: Math.floor(Math.random() * 300) + 50,
  }))
}

export default function DashboardPage() {
  const { user } = useAuth()
  const { getUserOrders, getUserApiKeys } = useOrders()
  const [tab, setTab] = useState('console')
  const [visibleKeys, setVisibleKeys] = useState({})
  const [copied, setCopied] = useState(null)
  const [balance, setBalance] = useState(null)
  const [transactions, setTransactions] = useState([])
  const [redeemModal, setRedeemModal] = useState(false)
  const [redeemCode, setRedeemCode] = useState('')
  const [redeemMsg, setRedeemMsg] = useState('')
  const ref = useRef(null)

  useEffect(() => { loadBalance() }, [])
  async function loadBalance() {
    try { const d = await api.balance.get(); setBalance(d.balance) } catch {}
    try { const t = await api.balance.transactions(); setTransactions(t) } catch {}
  }
  async function handleRedeem() {
    try {
      const d = await api.balance.redeem(redeemCode)
      setBalance(d.balance); setRedeemCode('')
      setRedeemMsg(`充值成功！+$${d.amount.toFixed(2)}`)
      setTimeout(() => setRedeemMsg(''), 3000)
      setRedeemModal(false)
      const t = await api.balance.transactions(); setTransactions(t)
    } catch (e) { setRedeemMsg(e.message) }
  }

  const orders = getUserOrders(user.id)
  const apiKeys = getUserApiKeys(user.id)
  const usageData = generateMockUsage()
  const pieData = generatePieData(apiKeys)
  const totalRequests = usageData.reduce((s, d) => s + d.requests, 0)
  const totalErrors = usageData.reduce((s, d) => s + d.errors, 0)

  useGSAP(() => {
    gsap.from('.dashboard-content', {
      y: 30, opacity: 0, duration: 0.6, ease: 'power3.out',
    })
  }, { scope: ref })

  function toggleKeyVisibility(keyId) {
    setVisibleKeys((prev) => ({ ...prev, [keyId]: !prev[keyId] }))
  }

  function handleCopy(key, keyId) {
    navigator.clipboard.writeText(key)
    setCopied(keyId)
    setTimeout(() => setCopied(null), 2000)
  }

  return (
    <div className="page dashboard-page" ref={ref}>
      <div className="container">
        <div className="dashboard-header">
          <div className="dashboard-user">
            <div className="dashboard-avatar-lg">{user.name[0].toUpperCase()}</div>
            <div>
              <h1>{user.name}</h1>
              <p>{user.email} · {user.role === 'admin' ? '管理员' : '开发者'}</p>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
          <div className="admin-stat-card" style={{ flex: 1, minWidth: 160 }}>
            <div className="stat-icon"><Wallet size={22} /></div>
            <div className="stat-value">${(balance ?? 0).toFixed(2)}</div>
            <div className="stat-label">账户余额</div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <button className="btn btn-primary" onClick={() => { setRedeemModal(true); setRedeemMsg(''); setRedeemCode('') }}><Gift size={16} /> 卡密充值</button>
          </div>
          {redeemMsg && <div style={{ display: 'flex', alignItems: 'center', color: redeemMsg.includes('成功') ? '#34d399' : '#f87171', fontSize: 14 }}>{redeemMsg}</div>}
        </div>

        <div className="dashboard-tabs">
          <button className={`dash-tab ${tab === 'console' ? 'active' : ''}`} onClick={() => setTab('console')}>
            <BarChart3 size={16} /> API 控制台
          </button>
          <button className={`dash-tab ${tab === 'keys' ? 'active' : ''}`} onClick={() => setTab('keys')}>
            <Key size={16} /> 我的密钥 ({apiKeys.length})
          </button>
          <button className={`dash-tab ${tab === 'orders' ? 'active' : ''}`} onClick={() => setTab('orders')}>
            <ClipboardList size={16} /> 我的订单 ({orders.length})
          </button>
          <button className={`dash-tab ${tab === 'tx' ? 'active' : ''}`} onClick={() => setTab('tx')}>
            <ArrowUp size={16} /> 交易记录
          </button>
        </div>

        <div className="dashboard-content">
          {tab === 'console' && (
            <div className="api-console">
              {/* Stats cards */}
              <div className="console-stats">
                {[
                  { icon: Activity, label: '总请求数', value: totalRequests.toLocaleString(), color: '#6366f1' },
                  { icon: Zap, label: '平均延迟', value: '42ms', color: '#22d3ee' },
                  { icon: TrendingUp, label: '成功率', value: ((1 - totalErrors / totalRequests) * 100).toFixed(1) + '%', color: '#34d399' },
                  { icon: AlertCircle, label: '错误数', value: totalErrors.toString(), color: '#f87171' },
                ].map((s, i) => (
                  <div key={i} className="console-stat-card glass">
                    <div className="console-stat-icon" style={{ color: s.color }}>
                      <s.icon size={22} strokeWidth={1.5} />
                    </div>
                    <div>
                      <span className="console-stat-value">{s.value}</span>
                      <span className="console-stat-label">{s.label}</span>
                    </div>
                  </div>
                ))}
              </div>

              {/* Charts row */}
              <div className="console-charts">
                <div className="chart-card card">
                  <h3 className="chart-title">请求量趋势 (7天)</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <AreaChart data={usageData}>
                      <defs>
                        <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
                      <XAxis dataKey="name" stroke="#5c5c76" fontSize={12} />
                      <YAxis stroke="#5c5c76" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          background: '#111118', border: '1px solid #1e1e2e',
                          borderRadius: 8, color: '#f1f1f5', fontSize: 13,
                        }}
                      />
                      <Area type="monotone" dataKey="requests" stroke="#6366f1" strokeWidth={2}
                        fill="url(#colorRequests)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-card card">
                  <h3 className="chart-title">延迟分布 (ms)</h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <BarChart data={usageData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
                      <XAxis dataKey="name" stroke="#5c5c76" fontSize={12} />
                      <YAxis stroke="#5c5c76" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          background: '#111118', border: '1px solid #1e1e2e',
                          borderRadius: 8, color: '#f1f1f5', fontSize: 13,
                        }}
                      />
                      <Bar dataKey="latency" fill="#22d3ee" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="console-charts">
                <div className="chart-card card">
                  <h3 className="chart-title">错误率趋势</h3>
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={usageData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e1e2e" />
                      <XAxis dataKey="name" stroke="#5c5c76" fontSize={12} />
                      <YAxis stroke="#5c5c76" fontSize={12} />
                      <Tooltip
                        contentStyle={{
                          background: '#111118', border: '1px solid #1e1e2e',
                          borderRadius: 8, color: '#f1f1f5', fontSize: 13,
                        }}
                      />
                      <Line type="monotone" dataKey="errors" stroke="#f87171" strokeWidth={2}
                        dot={{ fill: '#f87171', r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                <div className="chart-card card">
                  <h3 className="chart-title">各 API 调用占比</h3>
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                        paddingAngle={4} dataKey="value">
                        {pieData.map((_, i) => (
                          <Cell key={i} fill={COLORS[i % COLORS.length]} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          background: '#111118', border: '1px solid #1e1e2e',
                          borderRadius: 8, color: '#f1f1f5', fontSize: 13,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  <div className="pie-legend">
                    {pieData.map((d, i) => (
                      <span key={i} className="legend-item">
                        <span className="legend-dot" style={{ background: COLORS[i % COLORS.length] }} />
                        {d.name}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {tab === 'keys' && (
            <>
              {apiKeys.length === 0 ? (
                <div className="dash-empty">
                  <Key size={48} strokeWidth={1} className="dash-empty-icon" />
                  <h3>还没有 API 密钥</h3>
                  <p>购买商品后，API 密钥将在这里显示</p>
                </div>
              ) : (
                <div className="api-keys-grid">
                  {apiKeys.map((k) => (
                    <div key={k.id} className="api-key-card card">
                      <div className="api-key-header">
                        <div className="api-key-title-row">
                          <span className="api-key-product">{k.productName}</span>
                          <span className="badge badge-success">Active</span>
                        </div>
                        <span className="api-key-date">
                          创建于 {new Date(k.createdAt).toLocaleDateString('zh-CN')}
                        </span>
                      </div>
                      <code className="api-key-value">
                        {visibleKeys[k.id] ? k.key : k.key.replace(/[a-zA-Z0-9]/g, '•')}
                      </code>
                      <div className="api-key-actions">
                        <button className="btn btn-sm btn-ghost" onClick={() => toggleKeyVisibility(k.id)}>
                          {visibleKeys[k.id] ? <EyeOff size={14} /> : <Eye size={14} />}
                          {visibleKeys[k.id] ? '隐藏' : '显示'}
                        </button>
                        <button className="btn btn-sm btn-ghost" onClick={() => handleCopy(k.key, k.id)}>
                          {copied === k.id ? <CheckCircle2 size={14} /> : <Copy size={14} />}
                          {copied === k.id ? '已复制' : '复制'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'orders' && (
            <>
              {orders.length === 0 ? (
                <div className="dash-empty">
                  <ClipboardList size={48} strokeWidth={1} className="dash-empty-icon" />
                  <h3>还没有订单</h3>
                  <p>你的购买记录将在这里显示</p>
                </div>
              ) : (
                <div className="orders-list">
                  {orders.map((order) => (
                    <div key={order.id} className="order-card card">
                      <div className="order-header">
                        <div>
                          <span className="order-id">订单 #{order.id.slice(-8)}</span>
                          <span className="order-date">{new Date(order.createdAt).toLocaleString('zh-CN')}</span>
                        </div>
                        <span className={`badge ${order.status === 'paid' ? 'badge-success' : 'badge-warning'}`}>
                          {order.status === 'paid' ? '已支付' : order.status === 'completed' ? '已完成' : order.status}
                        </span>
                      </div>
                      <div className="order-items">
                        {order.items.map((item, i) => (
                          <div key={i} className="order-item">
                            <span>{item.name} x{item.quantity}</span>
                            <span>${(item.price * item.quantity).toFixed(2)}</span>
                          </div>
                        ))}
                      </div>
                      <div className="order-footer">
                        <span>合计：<strong>${order.total.toFixed(2)}</strong></span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {tab === 'tx' && (
            <div>
              {transactions.length === 0 ? (
                <div className="dash-empty"><ClipboardList size={48} strokeWidth={1} className="dash-empty-icon" /><h3>暂无交易记录</h3></div>
              ) : (
                <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>时间</th><th>类型</th><th>金额</th><th>余额</th><th>备注</th></tr></thead><tbody>
                  {transactions.map(tx => (
                    <tr key={tx.id}>
                      <td style={{ fontSize: 13 }}>{new Date(tx.created_at * 1000).toLocaleString('zh-CN')}</td>
                      <td><span className={`badge ${tx.amount > 0 ? 'badge-success' : 'badge-danger'}`}>{tx.type === 'recharge' ? '卡密充值' : tx.type === 'consumption' ? 'API 消费' : tx.type === 'manual' ? '管理员充值' : tx.type}</span></td>
                      <td style={{ color: tx.amount > 0 ? '#34d399' : '#f87171', fontWeight: 600 }}>{tx.amount > 0 ? '+' : ''}{tx.amount.toFixed(4)}</td>
                      <td style={{ fontSize: 13 }}>${tx.balance_after.toFixed(2)}</td>
                      <td style={{ fontSize: 12, color: 'var(--color-text-muted)' }}>{tx.reference || '-'}</td>
                    </tr>
                  ))}
                </tbody></table></div>
              )}
            </div>
          )}
        </div>
      </div>

      {redeemModal && createPortal(
        <>
          <div className="admin-modal-backdrop" onClick={() => setRedeemModal(false)} />
          <div className="admin-modal" style={{ zIndex: 10001 }}>
            <h2 style={{ margin: '0 0 16px', fontSize: 18 }}>卡密充值</h2>
            <div className="admin-form-group"><label>输入卡密兑换码</label><input value={redeemCode} onChange={e => setRedeemCode(e.target.value)} placeholder="ABCD-EFGH-IJKL-MNOP" style={{ fontFamily: 'monospace', letterSpacing: 2 }} /></div>
            {redeemMsg && <p style={{ color: redeemMsg.includes('成功') ? '#34d399' : '#f87171', fontSize: 14, marginBottom: 12 }}>{redeemMsg}</p>}
            <div className="admin-btn-row">
              <button className="btn btn-ghost" onClick={() => setRedeemModal(false)}>取消</button>
              <button className="btn btn-primary" onClick={handleRedeem} disabled={!redeemCode}>兑换</button>
            </div>
          </div>
        </>,
        document.body
      )}
    </div>
  )
}
