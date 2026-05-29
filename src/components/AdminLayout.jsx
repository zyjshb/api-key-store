import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Network, DollarSign, Users, ClipboardList,
  CreditCard, FileText, Shield, Settings, ExternalLink, Package,
  Menu, X, Key, LogOut, ChevronLeft, Clock
} from 'lucide-react'
import './AdminLayout.css'

const NAV = [
  { to: '/admin', icon: LayoutDashboard, label: '数据大盘', end: true },
  { to: '/admin/channels', icon: Network, label: '渠道与路由' },
  { to: '/admin/pricing', icon: DollarSign, label: '计费与倍率' },
  { to: '/admin/products', icon: Package, label: '商品管理' },
  { to: '/admin/users', icon: Users, label: '用户与Key' },
  { to: '/admin/orders', icon: ClipboardList, label: '订单管理' },
  { to: '/admin/cards', icon: CreditCard, label: '卡密系统' },
  { to: '/admin/recharges', icon: Clock, label: '充值审核' },
  { to: '/admin/logs', icon: FileText, label: '调用明细' },
  { to: '/admin/ratelimit', icon: Shield, label: '风控限流' },
  { to: '/admin/settings', icon: Settings, label: '站点设置' },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [collapsed, setCollapsed] = useState(false)

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <div className={`admin-layout ${collapsed ? 'collapsed' : ''}`}>
      <div className="admin-sidebar-backdrop" onClick={() => setCollapsed(true)} />

      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          <NavLink to="/admin" className="admin-brand" onClick={() => setCollapsed(true)}>
            <div className="logo-icon-wrap" style={{ width: 32, height: 32 }}>
              <Key size={17} strokeWidth={2.5} />
            </div>
            <span className="admin-brand-text">API<strong>Admin</strong></span>
          </NavLink>

          <button className="admin-collapse-btn" onClick={() => setCollapsed(!collapsed)}>
            <ChevronLeft size={16} className={`collapse-icon ${collapsed ? 'rotated' : ''}`} />
          </button>
        </div>

        <nav className="admin-nav">
          {NAV.map(({ to, icon: Icon, label, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) => `admin-nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setCollapsed(true)}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="admin-sidebar-bottom">
          <a href="/" className="admin-nav-item" style={{ marginBottom: 8 }}>
            <ExternalLink size={18} />
            <span>返回商城</span>
          </a>
          <div className="admin-user-info">
            <div className="admin-avatar">{user?.name?.[0]?.toUpperCase()}</div>
            <div className="admin-user-meta">
              <span className="admin-user-name">{user?.name}</span>
              <span className="admin-user-role">管理员</span>
            </div>
            <button className="admin-logout-btn" onClick={handleLogout} title="退出登录">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <button className="admin-hamburger" onClick={() => setCollapsed(!collapsed)}>
            {collapsed ? <Menu size={20} /> : <X size={20} />}
          </button>
          <span className="admin-topbar-title">管理后台</span>
        </header>
        <div className="admin-content">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
