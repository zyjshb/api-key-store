import { useState, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Mail, Lock, LogIn, Key } from 'lucide-react'
import './AuthPage.css'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [needRegister, setNeedRegister] = useState(false)
  const [loading, setLoading] = useState(false)
  const ref = useRef(null)

  useGSAP(() => {
    gsap.from('.auth-card-wrapper', { y: 50, opacity: 0, duration: 0.8, ease: 'power4.out' })
  }, { scope: ref })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setNeedRegister(false)
    setLoading(true)
    const result = await login(email, password)
    setLoading(false)
    if (result.success) {
      navigate('/')
    } else {
      if (result.error === '该邮箱未注册，请先创建账户') {
        setNeedRegister(true)
      } else {
        setError(result.error)
        gsap.from('.auth-error', { x: -8, duration: 0.12, repeat: 3, ease: 'power2.inOut',
          onComplete() { gsap.set('.auth-error', { x: 0 }) }
        })
      }
    }
  }

  return (
    <div className="page auth-page" ref={ref}>
      <div className="auth-bg-orb auth-bg-orb-1" />
      <div className="auth-bg-orb auth-bg-orb-2" />

      <div className="auth-card-wrapper">
        <div className="auth-card glass">
          <div className="auth-logo">
            <div className="logo-icon-wrap" style={{ width: 44, height: 44 }}>
              <Key size={22} strokeWidth={2.5} />
            </div>
          </div>
          <div className="auth-header">
            <h1>欢迎回来</h1>
            <p>登录你的 API Keys 账户</p>
          </div>

          {error && <div className="auth-error">{error}</div>}
          {needRegister && (
            <div className="auth-error" style={{ background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.3)' }}>
              该邮箱未注册&nbsp;&mdash;&nbsp;
              <Link to={`/register?email=${encodeURIComponent(email)}`} style={{ color: '#818cf8', fontWeight: 600 }}>
                立即注册 →
              </Link>
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">邮箱地址</label>
              <div className="input-icon-wrap">
                <Mail size={16} className="input-icon" />
                <input type="email" className="form-input has-icon" placeholder="you@example.com"
                  value={email} onChange={(e) => setEmail(e.target.value)} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">密码</label>
              <div className="input-icon-wrap">
                <Lock size={16} className="input-icon" />
                <input type="password" className="form-input has-icon" placeholder="输入密码"
                  value={password} onChange={(e) => setPassword(e.target.value)} required />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
              <LogIn size={18} /> {loading ? '登录中...' : '登录'}
            </button>
          </form>

          <p className="auth-switch">
            还没有账户？ <Link to="/register">立即注册 →</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
