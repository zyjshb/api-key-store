import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useCart } from '../context/CartContext'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Key, ShoppingCart, ChevronDown, LogOut, User, LayoutDashboard, Settings, Menu, X, Sparkles, Wallet } from 'lucide-react'
import './Navbar.css'

export default function Navbar() {
  const { user, logout, isAdmin } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()
  const [menuOpen, setMenuOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const navRef = useRef(null)

  useGSAP(() => {
    gsap.from(navRef.current, {
      y: -80,
      opacity: 0,
      duration: 0.8,
      ease: 'power4.out',
    })
  }, { scope: navRef })

  function handleLogout() {
    logout()
    setUserMenuOpen(false)
    navigate('/')
  }

  return (
    <nav className="navbar" ref={navRef}>
      <div className="navbar-glow" />
      <div className="navbar-inner container">
        <Link to="/" className="navbar-logo">
          <div className="logo-icon-wrap">
            <Key size={18} strokeWidth={2.5} />
          </div>
          <span className="logo-text">API<strong>Keys</strong></span>
        </Link>

        <div className={`navbar-links ${menuOpen ? 'open' : ''}`}>
          <Link to="/" className="nav-link" onClick={() => setMenuOpen(false)}>
            <Sparkles size={14} /> 首页
          </Link>
          <Link to="/products" className="nav-link" onClick={() => setMenuOpen(false)}>
            商品
          </Link>
          {isAdmin && (
            <Link to="/admin/products" className="nav-link nav-link-admin" onClick={() => setMenuOpen(false)}>
              <Settings size={14} /> 管理
            </Link>
          )}
        </div>

        <div className="navbar-actions">
          <Link to="/cart" className="cart-btn">
            <ShoppingCart size={20} strokeWidth={1.8} />
            {count > 0 && <span className="cart-badge">{count}</span>}
          </Link>

          {user ? (
            <div className="user-menu-wrapper">
              <button className="user-avatar-btn" onClick={() => setUserMenuOpen(!userMenuOpen)}>
                <div className="avatar">{user.name[0].toUpperCase()}</div>
                <span className="user-name">{user.name}</span>
                <ChevronDown size={14} className={`chevron ${userMenuOpen ? 'open' : ''}`} />
              </button>
              {userMenuOpen && (
                <>
                  <div className="menu-backdrop" onClick={() => setUserMenuOpen(false)} />
                  <div className="user-dropdown glass">
                    <div className="dropdown-user-info">
                      <div className="avatar avatar-sm">{user.name[0].toUpperCase()}</div>
                      <div>
                        <span className="dropdown-name">{user.name}</span>
                        <span className="dropdown-email">{user.email}</span>
                      </div>
                    </div>
                    <div className="dropdown-divider" />
                    <Link to="/dashboard" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                      <LayoutDashboard size={15} /> 我的控制台
                    </Link>
                    <Link to="/recharge" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                      <Wallet size={15} /> 充值
                    </Link>
                    {isAdmin && (
                      <Link to="/admin/products" className="dropdown-item" onClick={() => setUserMenuOpen(false)}>
                        <Settings size={15} /> 后台管理
                      </Link>
                    )}
                    <button className="dropdown-item dropdown-item-danger" onClick={handleLogout}>
                      <LogOut size={15} /> 退出登录
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <div className="auth-btns">
              <Link to="/login" className="btn btn-ghost btn-sm">登录</Link>
              <Link to="/register" className="btn btn-primary btn-sm">注册</Link>
            </div>
          )}

          <button
            className={`hamburger ${menuOpen ? 'active' : ''}`}
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="菜单"
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>
    </nav>
  )
}
