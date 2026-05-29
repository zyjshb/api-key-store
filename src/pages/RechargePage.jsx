import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { ArrowLeft, CheckCircle2, ArrowRight, CreditCard, Clock } from 'lucide-react'
import './AuthPage.css'

const PRESETS = [10, 20, 50, 100, 200, 500]
const METHODS = [
  { id: 'wechat', name: '微信支付', color: '#07c160', icon: '💬' },
  { id: 'alipay', name: '支付宝', color: '#1677ff', icon: '🔵' },
  { id: 'paypal', name: 'PayPal', color: '#0070ba', icon: '🅿️' },
]

export default function RechargePage() {
  const [step, setStep] = useState('form')
  const [method, setMethod] = useState('')
  const [amount, setAmount] = useState('')
  const [txnId, setTxnId] = useState('')
  const [note, setNote] = useState('')
  const [verifyCode, setVerifyCode] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [requests, setRequests] = useState([])
  const [qrCodes, setQrCodes] = useState({})
  const ref = useRef(null)

  useEffect(() => {
    api.balance.requests().then(setRequests).catch(() => {})
    api.admin.settings.get().then(s => setQrCodes(s)).catch(() => {})
  }, [])

  useGSAP(() => {
    gsap.from('.auth-card-wrapper', { y: 40, opacity: 0, duration: 0.7, ease: 'power4.out' })
  }, { scope: ref })

  async function handleSubmit(e) {
    e.preventDefault()
    if (!amount || Number(amount) <= 0) { setError('请输入有效金额'); return }
    if (!method) { setError('请选择支付方式'); return }
    setError(''); setLoading(true)
    try {
      const res = await api.balance.submitRequest({ amount: Number(amount), method, txn_id: txnId, note, verify_code: verifyCode })
      setVerifyCode(res.verify_code || '')
      setStep('done')
      const r = await api.balance.requests(); setRequests(r)
    } catch (e) { setError(e.message) }
    setLoading(false)
  }

  return (
    <div className="page auth-page" ref={ref} style={{ background: 'var(--color-bg)' }}>
      <div className="auth-bg-orb auth-bg-orb-1" /><div className="auth-bg-orb auth-bg-orb-2" />
      <div className="auth-card-wrapper">
        <Link to="/dashboard" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: 'var(--color-text-muted)', fontSize: 14, marginBottom: 16, textDecoration: 'none' }}><ArrowLeft size={14} /> 返回控制台</Link>

        {step === 'form' && (
          <div className="auth-card glass">
            <div className="auth-header"><h1>账户充值</h1><p>选择支付方式转账，管理员审核后到账</p></div>
            {error && <div className="auth-error">{error}</div>}

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">充值金额</label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
                  {PRESETS.map(p => (
                    <button type="button" key={p} className={`btn ${amount === String(p) ? 'btn-primary' : 'btn-ghost'} btn-sm`} onClick={() => setAmount(String(p))}>${p}</button>
                  ))}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginLeft: 4 }}>
                    <span style={{ color: 'var(--color-text-muted)', fontSize: 14 }}>$</span>
                    <input type="number" className="form-input" style={{ width: 80, padding: '4px 8px' }} placeholder="自定义" value={amount} onChange={e => setAmount(e.target.value)} min="1" />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">支付方式</label>
                <div style={{ display: 'flex', gap: 8 }}>
                  {METHODS.map(m => (
                    <button type="button" key={m.id} className={`btn ${method === m.id ? 'btn-primary' : 'btn-ghost'}`}
                      onClick={() => { setMethod(m.id); if (!verifyCode) setVerifyCode(Math.random().toString(36).slice(2, 8).toUpperCase()) }}
                      style={{ flex: 1, flexDirection: 'column', gap: 4, padding: '12px 8px', display: 'flex', alignItems: 'center' }}>
                      <span style={{ fontSize: 20 }}>{m.icon}</span>
                      <span style={{ fontSize: 13 }}>{m.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {method && (
                <div style={{ background: 'var(--color-bg)', borderRadius: 12, padding: 16, marginBottom: 16, textAlign: 'center' }}>
                  <p style={{ fontSize: 13, color: 'var(--color-text-muted)', marginBottom: 12 }}>
                    请使用{method === 'wechat' ? '微信' : method === 'alipay' ? '支付宝' : 'PayPal'}扫描下方收款码转账
                    <strong style={{ color: '#34d399' }}> ${Number(amount || 0).toFixed(2)}</strong>
                  </p>
                  <div style={{ width: 180, height: 180, background: '#fff', borderRadius: 12, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    {qrCodes[method + '_qr'] ? (
                      <img src={qrCodes[method + '_qr']} alt="收款码" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                    ) : (
                      <span style={{ color: '#999', fontSize: 13, textAlign: 'center', padding: 16 }}>收款码未设置<br/>请联系管理员</span>
                    )}
                  </div>
                  <p style={{ fontSize: 12, color: '#fbbf24', marginTop: 12, fontWeight: 600 }}>
                    转账备注必须填写此验证码：<span style={{ fontSize: 18, letterSpacing: 3, fontFamily: 'monospace' }}>{verifyCode}</span>
                  </p>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">交易流水号（选填，便于快速审核）</label>
                <input className="form-input" value={txnId} onChange={e => setTxnId(e.target.value)} placeholder="微信/支付宝交易单号" />
              </div>
              <div className="form-group">
                <label className="form-label">转账备注（选填）</label>
                <input className="form-input" value={note} onChange={e => setNote(e.target.value)} placeholder="转账时间、金额等信息" />
              </div>

              <div style={{ background: 'rgba(251,191,36,0.1)', borderRadius: 8, padding: 12, fontSize: 12, color: '#fbbf24', marginBottom: 16 }}>
                转账完成后请提交申请，管理员核实到账后会自动审批，余额即时到账。
              </div>

              <button type="submit" className="btn btn-primary btn-lg auth-submit" disabled={loading || !amount || !method}>
                {loading ? '提交中...' : '提交充值申请'}
              </button>
            </form>
          </div>
        )}

        {step === 'done' && (
          <div className="auth-card glass" style={{ textAlign: 'center' }}>
            <CheckCircle2 size={56} strokeWidth={1.5} style={{ color: '#34d399', marginBottom: 12 }} />
            <h1>申请已提交</h1>
            <p style={{ color: 'var(--color-text-muted)' }}>管理员审核通过后余额自动到账</p>
            <div style={{ background: 'rgba(251,191,36,0.15)', borderRadius: 10, padding: 16, marginTop: 16 }}>
              <p style={{ fontSize: 13, color: '#fbbf24', margin: 0 }}>转账验证码</p>
              <p style={{ fontSize: 28, fontWeight: 700, letterSpacing: 6, fontFamily: 'monospace', color: '#fbbf24', margin: '8px 0' }}>{verifyCode}</p>
              <p style={{ fontSize: 12, color: 'var(--color-text-muted)', margin: 0 }}>请确保转账时在备注中填写了此验证码</p>
            </div>
            <div style={{ display: 'flex', gap: 10, marginTop: 20, justifyContent: 'center' }}>
              <Link to="/dashboard" className="btn btn-primary">返回控制台 <ArrowRight size={16} /></Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
