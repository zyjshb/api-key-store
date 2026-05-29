import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useOrders } from '../context/OrderContext'
import { api } from '../api'
import { useGSAP } from '@gsap/react'
import gsap from 'gsap'
import { Wallet, Shield, CheckCircle2, Copy, ArrowRight, Gift } from 'lucide-react'
import './CheckoutPage.css'

function ProcessingAnim() {
  return (
    <svg viewBox="0 0 200 60" fill="none" className="processing-svg">
      <circle cx="40" cy="30" r="18" fill="none" stroke="#6366f1" strokeWidth="2">
        <animate attributeName="stroke-dashoffset" values="113;0" dur="1.5s" repeatCount="indefinite" />
        <animate attributeName="stroke-dasharray" values="0,113;113,0" dur="1.5s" repeatCount="indefinite" />
      </circle>
      <circle cx="40" cy="30" r="4" fill="#6366f1"><animate attributeName="opacity" values="0.4;1;0.4" dur="1s" repeatCount="indefinite" /></circle>
      <circle cx="80" cy="30" r="3" fill="#a78bfa" opacity="0.3"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="0.8s" begin="0s" repeatCount="indefinite" /></circle>
      <circle cx="100" cy="30" r="3" fill="#a78bfa" opacity="0.3"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="0.8s" begin="0.2s" repeatCount="indefinite" /></circle>
      <circle cx="120" cy="30" r="3" fill="#a78bfa" opacity="0.3"><animate attributeName="opacity" values="0.2;0.8;0.2" dur="0.8s" begin="0.4s" repeatCount="indefinite" /></circle>
      <path d="M140 22l14 8-14 8" stroke="#22d3ee" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" opacity="0.5"><animate attributeName="opacity" values="0.3;0.8;0.3" dur="1.2s" repeatCount="indefinite" /></path>
      <rect x="162" y="22" width="16" height="16" rx="4" fill="#34d399" opacity="0.1" stroke="#34d399" strokeWidth="1" />
      <path d="M166 30l3 3 5-5" stroke="#34d399" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" opacity="0"><animate attributeName="opacity" values="0;1" dur="0.3s" begin="1.2s" repeatCount="indefinite" /></path>
    </svg>
  )
}

function SuccessAnim() {
  return (
    <svg viewBox="0 0 120 120" fill="none" className="success-svg">
      <circle cx="60" cy="60" r="52" fill="#34d399" opacity="0.08" />
      <circle cx="60" cy="60" r="52" fill="none" stroke="#34d399" strokeWidth="2" strokeDasharray="327" strokeDashoffset="327"><animate attributeName="stroke-dashoffset" from="327" to="0" dur="0.6s" fill="freeze" /></circle>
      <circle cx="60" cy="60" r="30" fill="#34d399" opacity="0.15"><animate attributeName="opacity" values="0.15;0.3;0.15" dur="2s" repeatCount="indefinite" /><animate attributeName="r" values="30;35;30" dur="2s" repeatCount="indefinite" /></circle>
      <path d="M42 60l12 12 24-26" stroke="#34d399" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="70" strokeDashoffset="70"><animate attributeName="stroke-dashoffset" from="70" to="0" dur="0.4s" begin="0.5s" fill="freeze" /></path>
    </svg>
  )
}

export default function CheckoutPage() {
  const { items, total, clearCart } = useCart()
  const { user } = useAuth()
  const { createOrder } = useOrders()
  const [step, setStep] = useState('confirm')
  const [generatedKeys, setGeneratedKeys] = useState([])
  const [copiedKey, setCopiedKey] = useState(null)
  const [balance, setBalance] = useState(null)
  const [insufficient, setInsufficient] = useState(false)
  const [redeemModal, setRedeemModal] = useState(false)
  const [redeemCode, setRedeemCode] = useState('')
  const [redeemMsg, setRedeemMsg] = useState('')
  const ref = useRef(null)
  const processingRef = useRef(null)
  const doneRef = useRef(null)

  useEffect(() => { api.balance.get().then(d => setBalance(d.balance)).catch(() => {}) }, [])

  useGSAP(() => {
    if (step !== 'confirm') return
    gsap.fromTo('.checkout-title', { y: -20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' })
    gsap.fromTo('.checkout-left > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.1, duration: 0.5, ease: 'power3.out' })
    gsap.fromTo('.checkout-right', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'power3.out' }, '-=0.3')
  }, { scope: ref, dependencies: [step] })

  useGSAP(() => {
    if (step !== 'processing') return
    gsap.fromTo('.processing-content', { scale: 0.9, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.4, ease: 'power3.out' })
  }, { scope: processingRef, dependencies: [step] })

  useGSAP(() => {
    if (step !== 'done') return
    gsap.fromTo('.success-svg', { scale: 0 }, { scale: 1, duration: 0.6, ease: 'back.out(2)' })
    gsap.fromTo('.checkout-done h1', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 })
    gsap.fromTo('.checkout-done > p', { y: 15, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 })
    gsap.fromTo('.api-key-card', { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.15, duration: 0.5, ease: 'power3.out' })
    gsap.fromTo('.checkout-done-actions', { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.4 })
  }, { scope: doneRef, dependencies: [step] })

  if (items.length === 0 && step === 'confirm') {
    return <div className="page checkout-page"><div className="container" style={{ textAlign: 'center', paddingTop: 120 }}><h2>购物车是空的</h2><Link to="/products" className="btn btn-primary mt-3">去选购</Link></div></div>
  }

  async function handlePay() {
    if ((balance || 0) < total) { setInsufficient(true); return }
    setStep('processing')
    try {
      const data = await createOrder(user.id, items, total)
      // deduct from balance
      await api.balance.get().then(d => setBalance(d.balance)).catch(() => {})
      setGeneratedKeys(data.keys || [])
      setStep('done')
      clearCart()
    } catch (e) { console.error(e); setStep('done') }
  }

  async function handleRedeem() {
    try {
      const d = await api.balance.redeem(redeemCode)
      setBalance(d.balance); setRedeemCode('')
      setRedeemMsg(`+$${d.amount.toFixed(2)}`)
      setTimeout(() => setRedeemMsg(''), 3000)
      setRedeemModal(false); setInsufficient(false)
    } catch (e) { setRedeemMsg(e.message) }
  }

  return (
    <div className="page checkout-page" ref={ref}>
      <div className="container">
        <Link to="/cart" className="checkout-back">← 返回购物车</Link>
        <h1 className="checkout-title">结算</h1>

        {step === 'confirm' && (
          <div className="checkout-grid">
            <div className="checkout-left">
              <div className="card">
                <h3 className="co-heading">订单商品</h3>
                {items.map((item) => (
                  <div key={item.productId} className="co-item">
                    <div className="co-item-visual" style={{ background: item.gradient }}>{item.icon}</div>
                    <div className="co-item-info"><span className="co-item-name">{item.name}</span><span className="co-item-meta">×{item.quantity} · {item.quota}</span></div>
                    <span className="co-item-price">${(item.price * item.quantity).toFixed(2)}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="checkout-right">
              <div className="card co-summary">
                <h3 className="co-heading">订单摘要</h3>
                <div className="co-summary-rows">
                  <div className="co-summary-row"><span>商品小计</span><span>${total.toFixed(2)}</span></div>
                  <div className="co-summary-row co-summary-total"><span>合计</span><span>${total.toFixed(2)}</span></div>
                </div>

                <div style={{ marginTop: 16, padding: 14, background: 'var(--color-bg)', borderRadius: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                    <span style={{ fontSize: 14, color: 'var(--color-text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}><Wallet size={16} /> 账户余额</span>
                    <button className="btn btn-ghost btn-sm" onClick={() => { setRedeemModal(true); setRedeemMsg(''); setRedeemCode('') }} style={{ color: 'var(--color-primary-light)' }}><Gift size={13} /> 卡密充值</button>
                  </div>
                  <span style={{ fontSize: 24, fontWeight: 700, color: (balance || 0) >= total ? '#34d399' : '#f87171' }}>${(balance ?? 0).toFixed(2)}</span>
                  {insufficient && <p style={{ color: '#f87171', fontSize: 13, marginTop: 8 }}>余额不足，差额 ${(total - (balance || 0)).toFixed(2)}，请充值后支付</p>}
                </div>

                <div className="co-account" style={{ marginTop: 12 }}><Shield size={13} /><span>{user.email}</span></div>
                <button className="co-pay-btn" onClick={handlePay} disabled={!items.length}>
                  <Wallet size={18} /> 余额支付 ${total.toFixed(2)}
                </button>
              </div>
            </div>
          </div>
        )}

        {step === 'processing' && (
          <div className="checkout-processing" ref={processingRef}><div className="processing-content"><ProcessingAnim /><h2>正在处理支付</h2><p>正在生成你的专属 API 密钥，请稍候...</p></div></div>
        )}

        {step === 'done' && (
          <div className="checkout-done" ref={doneRef}>
            <SuccessAnim /><h1>购买成功</h1><p>API 密钥已生成，请立即保存</p>
            <div className="api-keys-list">
              {generatedKeys.map((k) => (
                <div key={k.id} className="api-key-card card">
                  <div className="api-key-header"><span className="api-key-product">{k.productName}</span>
                    <button className="btn btn-sm btn-ghost" onClick={() => { navigator.clipboard.writeText(k.key); setCopiedKey(k.id); setTimeout(() => setCopiedKey(null), 2000) }}>{copiedKey === k.id ? <><CheckCircle2 size={13} /> 已复制</> : <><Copy size={13} /> 复制</>}</button>
                  </div>
                  <code className="api-key-value">{k.key}</code>
                </div>
              ))}
            </div>
            <div className="checkout-done-actions">
              <button className="btn btn-outline" onClick={() => { const all = generatedKeys.map((k) => `${k.productName}: ${k.key}`).join('\n'); navigator.clipboard.writeText(all); setCopiedKey('all'); setTimeout(() => setCopiedKey(null), 2000) }}>{copiedKey === 'all' ? <><CheckCircle2 size={16} /> 已复制全部</> : <><Copy size={16} /> 一键复制全部</>}</button>
              <Link to="/dashboard" className="btn btn-primary">查看我的密钥 <ArrowRight size={16} /></Link>
            </div>
          </div>
        )}
      </div>

      {redeemModal && createPortal(
        <>
          <div className="admin-modal-backdrop" onClick={() => setRedeemModal(false)} />
          <div className="admin-modal" style={{ maxWidth: 420 }}>
            <h2 style={{ margin: '0 0 16px', fontSize: 18 }}>卡密充值</h2>
            <div className="admin-form-group"><label>输入卡密兑换码</label><input value={redeemCode} onChange={e => setRedeemCode(e.target.value)} placeholder="ABCD-EFGH-IJKL-MNOP" style={{ fontFamily: 'monospace', letterSpacing: 2 }} /></div>
            {redeemMsg && <p style={{ color: redeemMsg.startsWith('+') ? '#34d399' : '#f87171', fontSize: 14, marginBottom: 12 }}>{redeemMsg}</p>}
            <div className="admin-btn-row"><button className="btn btn-ghost" onClick={() => setRedeemModal(false)}>取消</button><button className="btn btn-primary" onClick={handleRedeem} disabled={!redeemCode}>兑换</button></div>
          </div>
        </>,
        document.body
      )}
    </div>
  )
}
