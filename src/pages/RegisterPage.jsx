import { useState, useRef } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Mail, Lock, User, UserPlus, Key } from 'lucide-react'
import './AuthPage.css'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [name, setName] = useState('')
  const [email, setEmail] = useState(searchParams.get('email') || '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const ref = useRef(null)

  useGSAP(() => {
    gsap.from('.auth-card-wrapper', { y: 50, opacity: 0, duration: 0.8, ease: 'power4.out' })
  }, { scope: ref })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (password.length < 4) { setError('密码长度至少 4 位'); return }
    setLoading(true)
    const result = await register(name, email, password)
    setLoading(false)
    if (result.success) { navigate('/') }
    else { setError(result.error) }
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
            <h1>创建账户</h1>
            <p>开始管理你的 API 密钥</p>
          </div>

          {error && <div className="auth-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">昵称</label>
              <div className="input-icon-wrap">
                <User size={16} className="input-icon" />
                <input type="text" className="form-input has-icon" placeholder="你的名字"
                  value={name} onChange={(e) => setName(e.target.value)} required />
              </div>
            </div>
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
                <input type="password" className="form-input has-icon" placeholder="至少 4 位密码"
                  value={password} onChange={(e) => setPassword(e.target.value)} required minLength={4} />
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading}>
              <UserPlus size={18} /> {loading ? '注册中...' : '创建账户'}
            </button>
          </form>

          <p className="auth-switch">
            已有账户？ <Link to="/login">立即登录 →</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
