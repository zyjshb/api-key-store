import { useState, useEffect, useRef } from 'react'
import { useSearchParams, Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { api } from '../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Gift, CheckCircle2, ArrowRight, Wallet, Key } from 'lucide-react'
import './AuthPage.css'

export default function RedeemPage() {
  const [searchParams] = useSearchParams()
  const { user } = useAuth()
  const [code, setCode] = useState(searchParams.get('code') || '')
  const [msg, setMsg] = useState('')
  const [balance, setBalance] = useState(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    if (user) api.balance.get().then(d => setBalance(d.balance)).catch(() => {})
  }, [user])

  useGSAP(() => {
    gsap.from('.auth-card-wrapper', { y: 40, opacity: 0, duration: 0.7, ease: 'power4.out' })
  }, { scope: ref })

  async function handleRedeem() {
    if (!code.trim()) { setMsg('请输入卡密'); return }
    if (!user) { setMsg('请先登录'); return }
    setLoading(true); setMsg('')
    try {
      const d = await api.balance.redeem(code.trim().toUpperCase())
      setBalance(d.balance); setDone(true)
      setMsg(`兑换成功！+$${d.amount.toFixed(2)}`)
    } catch (e) { setMsg(e.message) }
    setLoading(false)
  }

  if (!user) {
    return (
      <div className="page auth-page" ref={ref} style={{ background: 'var(--color-bg)' }}>
        <div className="auth-bg-orb auth-bg-orb-1" /><div className="auth-bg-orb auth-bg-orb-2" />
        <div className="auth-card-wrapper">
          <div className="auth-card glass" style={{ textAlign: 'center' }}>
            <Key size={40} strokeWidth={1.5} style={{ marginBottom: 16, color: 'var(--color-primary-light)' }} />
            <h1>卡密兑换</h1><p style={{ color: 'var(--color-text-muted)' }}>请先登录以兑换卡密</p>
            <Link to="/login?redirect=/redeem" className="btn btn-primary btn-lg" style={{ marginTop: 16 }}>登录</Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="page auth-page" ref={ref} style={{ background: 'var(--color-bg)' }}>
      <div className="auth-bg-orb auth-bg-orb-1" /><div className="auth-bg-orb auth-bg-orb-2" />
      <div className="auth-card-wrapper">
        <div className="auth-card glass" style={{ textAlign: done ? 'center' : 'left' }}>
          {done ? (
            <>
              <CheckCircle2 size={56} strokeWidth={1.5} style={{ color: '#34d399', marginBottom: 12 }} />
              <h1>兑换成功</h1><p style={{ color: 'var(--color-text-muted)' }}>{msg}</p>
              <div style={{ background: 'var(--color-bg)', borderRadius: 10, padding: 14, marginTop: 16 }}>
                <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>当前余额</span>
                <div style={{ fontSize: 28, fontWeight: 700, marginTop: 4 }}>${balance?.toFixed(2)}</div>
              </div>
              <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'center' }}>
                <button className="btn btn-ghost" onClick={() => { setDone(false); setCode(''); setMsg('') }}>继续兑换</button>
                <Link to="/products" className="btn btn-primary">去购物 <ArrowRight size={16} /></Link>
              </div>
            </>
          ) : (
            <>
              <div className="auth-logo"><div className="logo-icon-wrap" style={{ width: 44, height: 44 }}><Gift size={22} /></div></div>
              <div className="auth-header"><h1>卡密兑换</h1><p>输入卡密兑换码，余额即时到账</p></div>
              {msg && <div className="auth-error" style={{ color: msg.includes('成功') ? '#34d399' : undefined }}>{msg}</div>}
              <div className="form-group">
                <label className="form-label">卡密兑换码</label>
                <input className="form-input" value={code} onChange={e => setCode(e.target.value.toUpperCase())} placeholder="ABCD-EFGH-IJKL-MNOP" style={{ fontFamily: 'monospace', letterSpacing: 3, fontSize: 16, textAlign: 'center' }} />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 13, color: 'var(--color-text-muted)' }}>
                <Wallet size={14} />余额：<strong style={{ color: 'var(--color-text)' }}>${(balance ?? 0).toFixed(2)}</strong>
              </div>
              <button className="btn btn-primary btn-lg auth-submit" onClick={handleRedeem} disabled={loading || !code.trim()}>
                <Gift size={18} /> {loading ? '兑换中...' : '立即兑换'}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
